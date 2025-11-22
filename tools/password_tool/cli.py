"""CLI entrypoint for password analysis and wordlist generation."""
from __future__ import annotations
import argparse
import sys
from pathlib import Path
from .analyzer import analyze
from .generator import generate_from_inputs


def main(argv: list[str] | None = None) -> int:
    argv = argv if argv is not None else sys.argv[1:]
    parser = argparse.ArgumentParser(prog="password-tool", description="Password analyzer and custom wordlist generator")
    sub = parser.add_subparsers(dest="cmd")

    a = sub.add_parser("analyze", help="Analyze a password")
    a.add_argument("password", help="Password to analyze")
    a.add_argument("--user", "-u", action="append", help="Additional user inputs (name, email, etc.)")

    g = sub.add_parser("generate", help="Generate custom wordlist")
    g.add_argument("--name", help="User name, can be multiple words")
    g.add_argument("--birth", help="Birthdate or year (e.g. 1988 or 1988-05-12)")
    g.add_argument("--pet", help="Pet name")
    g.add_argument("--extra", "-e", action="append", help="Extra tokens to include")
    g.add_argument("--no-leet", action="store_true", help="Disable leetspeak variants")
    g.add_argument("--start-year", type=int, default=1970)
    g.add_argument("--end-year", type=int, default=2025)
    g.add_argument("--max", type=int, default=50000, help="Maximum number of candidates to generate")
    g.add_argument("--output", "-o", default="wordlist.txt", help="Output file path (.txt)")

    gui = sub.add_parser("gui", help="Launch a simple Tkinter GUI")

    args = parser.parse_args(argv)
    if args.cmd == "analyze":
        res = analyze(args.password, args.user or [])
        # pretty print minimal
        try:
            import json
            print(json.dumps(res, indent=2, default=str))
        except Exception:
            print(res)
        return 0

    if args.cmd == "generate":
        extras = args.extra or []
        candidates = generate_from_inputs(name=args.name, birthdate=args.birth, pet=args.pet, extra=extras,
                                          include_leet=(not args.no_leet), year_range=(args.start_year, args.end_year),
                                          max_results=args.max)
        out_path = Path(args.output)
        with out_path.open("w", encoding="utf8") as f:
            for c in candidates:
                f.write(c + "\n")
        print(f"Wrote {len(candidates)} candidates to {out_path}")
        return 0

    if args.cmd == "gui":
        try:
            from .gui import run_gui
            run_gui()
            return 0
        except Exception as e:
            print("Failed to launch GUI:", e)
            return 2

    parser.print_help()
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
