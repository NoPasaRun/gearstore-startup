TRANSLIT_MAP = str.maketrans(dict(zip(
    list(
        "абвгдеёжзийклмнопрстуфхцчшщъыьэюя"
        "áàảãạăắằẳẵặâấầẩẫậéèẻẽẹêếềểễệíìỉĩịóòỏõ"
        "ọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵđ"
    ),
    [
        *list("abvgdee"), "zh", *list("ziyklmnoprstufh"),
        "ts", "ch", "sh", "ch", *list("_y_eu"), "ya",
        *["a"]*17, *["e"]*11, *["i"]*5, *["o"]*17,
        *["u"]*11, *["y"]*5, "d"
    ]
)))


def slugify(text: str, separator: str = '-', max_length: int = 100) -> str:
    if not text:
        return ""
    text = text.lower().translate(TRANSLIT_MAP)
    text = ''.join(c for c in text if c.isalnum() or c.isspace() or c == separator)

    text = separator.join(text.split())
    if len(text) > max_length:
        text = text[:max_length]
    return text.rstrip(separator)
