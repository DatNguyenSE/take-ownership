"""Name search that ignores upper/lower case and Vietnamese accents."""

import unicodedata


def fold(text: str) -> str:
    text = text.replace("đ", "d").replace("Đ", "D")
    decomposed = unicodedata.normalize("NFD", text)
    no_marks = "".join(ch for ch in decomposed if unicodedata.category(ch) != "Mn")
    return no_marks.casefold().strip()


def name_matches(name: str, query: str) -> bool:
    q = query.strip()
    if not q:
        return True
    return q.casefold() in name.casefold() or fold(q) in fold(name)
