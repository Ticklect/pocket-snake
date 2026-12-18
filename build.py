"""Build Pocket Snake for the terminal and browser from the same .rt sources.

This compatibility build uses rustc. It never claims to check Rattle proofs.
"""

import argparse
import base64
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "web"
OUT = ROOT / "build"


def run(*args):
    """Keep generated files out of the source directories."""
    subprocess.run(args, cwd=OUT, check=True)


def prepare_rust():
    """Copy the shared code, omitting only the known Rattle annotations."""
    for path in sorted((ROOT / "src").glob("*.rt")):
        code = path.read_text(encoding="utf-8")
        code, count = re.subn(r"(?m)^#!\[dialect\((?:Rust|Rattle)\)\]\n", "", code)
        if count != 1:
            raise ValueError(f"Expected one dialect directive in {path.name}")
        if path.name == "pace.rt":
            for annotation in (
                "#[total]\n",
                "    ensures { (85 ≤ result) × (result ≤ 175) }\n",
            ):
                if code.count(annotation) != 1:
                    raise ValueError(
                        "Update the compatibility build for the new pace contract"
                    )
                code = code.replace(annotation, "")
        (OUT / path.with_suffix(".rs").name).write_text(code, encoding="utf-8")


def compile_web():
    shutil.copyfile(WEB / "bridge.rs", OUT / "bridge.rs")
    run(
        "rustc",
        "--edition=2021",
        "--target",
        "wasm32-unknown-unknown",
        "--crate-type=cdylib",
        "-Copt-level=z",
        "-Cpanic=abort",
        "-Clto=yes",
        "-Ccodegen-units=1",
        "-Cstrip=symbols",
        "bridge.rs",
        "-o",
        "snake.wasm",
    )

    # Generate a fallback from the exact same module for browsers that block WASM.
    run("wasm2js", "snake.wasm", "--all-features", "-Oz", "-o", "generated.js")
    generated = (OUT / "generated.js").read_text(encoding="utf-8")
    body, marker, _ = generated.partition("export var memory")
    if not marker or "var retasmFunc =" not in body:
        raise ValueError(
            "Unexpected Binaryen output. Check the pinned wasm2js version."
        )
    (OUT / "compat.js").write_text(
        "function compat(){\n" + body + "\nreturn retasmFunc;\n}", encoding="utf-8"
    )
    run("terser", "compat.js", "-c", "-m", "-o", "compat.min.js")
    run("terser", WEB / "scenery.js", WEB / "arcade.js", "-c", "-m", "-o", "ui.min.js")


def bundle():
    html = (WEB / "index.html").read_text(encoding="utf-8")
    parts = {
        "__MODULE__": base64.b64encode((OUT / "snake.wasm").read_bytes()).decode(
            "ascii"
        ),
        "/*COMPAT*/": (OUT / "compat.min.js").read_text(encoding="utf-8"),
        "/*GAME_UI*/": (OUT / "ui.min.js").read_text(encoding="utf-8"),
    }
    for marker, value in parts.items():
        if html.count(marker) != 1:
            raise ValueError(f"Expected one {marker} marker in the web template")
        html = html.replace(marker, value)
    output = OUT / "Pocket-Snake.html"
    output.write_text(html, encoding="utf-8")
    print(f"Built {output.name} ({output.stat().st_size:,} bytes)")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--host-only", action="store_true", help="Build only the terminal engine"
    )
    args = parser.parse_args()
    OUT.mkdir(exist_ok=True)
    prepare_rust()
    run("rustc", "--edition=2021", "-O", "main.rs", "-o", "snake_host")
    if not args.host_only:
        compile_web()
        bundle()


if __name__ == "__main__":
    main()
