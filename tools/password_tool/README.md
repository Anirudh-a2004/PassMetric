Password Strength Analyzer & Custom Wordlist Generator

This mini-tool provides:
- Password analysis using zxcvbn (if installed) or a simple entropy fallback.
- Custom wordlist generation from user inputs (name, birthdate, pet, extra tokens) with leetspeak variants and year appends.
- CLI and a minimal Tkinter GUI.

Quick start

1. Create a virtual env (recommended) and install dependencies:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r tools/password_tool/requirements.txt
```

2. CLI usage examples:

Analyze a password:

```powershell
python -m tools.password_tool.cli analyze "P@ssw0rd123" -u alice -u alice@example.com
```

Generate a wordlist:

```powershell
python -m tools.password_tool.cli generate --name "Alice Bob" --birth 1990 --pet Fluffy -o alice_wordlist.txt
```

3. Launch GUI:

```powershell
python -m tools.password_tool.cli gui
```

Notes & caveats
- For best analysis install `zxcvbn-python` (included in requirements). If it's not installed the analyzer will fall back to a simple entropy estimate.
- NLTK is listed in requirements for future enhancements (e.g., tokenization or dictionary-based expansion). You may need to run `nltk.download()` for corpora if used.
- The generator aims to be conservative with explosion control; tune `--max` in the CLI if you want larger outputs.

Security and ethics
- Use generated wordlists only for legitimate security testing on systems you own or are authorized to test.
