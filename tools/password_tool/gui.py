"""Minimal Tkinter GUI for the password tool."""
from __future__ import annotations
import tkinter as tk
from tkinter import ttk, filedialog, messagebox
from .analyzer import analyze
from .generator import generate_from_inputs


def run_gui() -> None:
    root = tk.Tk()
    root.title("Password Strength Analyzer & Wordlist Generator")
    frm = ttk.Frame(root, padding=12)
    frm.grid()

    # Analysis section
    ttk.Label(frm, text="Password to analyze:").grid(column=0, row=0, sticky="w")
    pw_var = tk.StringVar()
    ttk.Entry(frm, width=40, textvariable=pw_var).grid(column=1, row=0)
    def on_analyze():
        pw = pw_var.get()
        if not pw:
            messagebox.showinfo("Info", "Please enter a password to analyze")
            return
        res = analyze(pw)
        messagebox.showinfo("Analysis", str(res))
    ttk.Button(frm, text="Analyze", command=on_analyze).grid(column=2, row=0)

    # Generator inputs
    ttk.Separator(frm, orient="horizontal").grid(column=0, row=1, columnspan=3, sticky="ew", pady=8)
    ttk.Label(frm, text="Name:").grid(column=0, row=2, sticky="w")
    name_var = tk.StringVar()
    ttk.Entry(frm, width=40, textvariable=name_var).grid(column=1, row=2)

    ttk.Label(frm, text="Birthdate/Year:").grid(column=0, row=3, sticky="w")
    birth_var = tk.StringVar()
    ttk.Entry(frm, width=40, textvariable=birth_var).grid(column=1, row=3)

    ttk.Label(frm, text="Pet name:").grid(column=0, row=4, sticky="w")
    pet_var = tk.StringVar()
    ttk.Entry(frm, width=40, textvariable=pet_var).grid(column=1, row=4)

    output_var = tk.StringVar(value="wordlist.txt")
    ttk.Label(frm, text="Output file:").grid(column=0, row=5, sticky="w")
    ttk.Entry(frm, width=30, textvariable=output_var).grid(column=1, row=5, sticky="w")
    def choose_out():
        p = filedialog.asksaveasfilename(defaultextension=".txt", filetypes=[("Text files","*.txt")])
        if p:
            output_var.set(p)
    ttk.Button(frm, text="Browse", command=choose_out).grid(column=2, row=5)

    def on_generate():
        name = name_var.get()
        birth = birth_var.get()
        pet = pet_var.get()
        out = output_var.get() or "wordlist.txt"
        candidates = generate_from_inputs(name=name, birthdate=birth, pet=pet, max_results=50000)
        try:
            with open(out, "w", encoding="utf8") as f:
                for c in candidates:
                    f.write(c + "\n")
            messagebox.showinfo("Done", f"Wrote {len(candidates)} candidates to {out}")
        except Exception as e:
            messagebox.showerror("Error", str(e))

    ttk.Button(frm, text="Generate Wordlist", command=on_generate).grid(column=0, row=6, columnspan=3, pady=10)

    root.mainloop()
