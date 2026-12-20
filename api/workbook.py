"""Private local Excel copy, separate from public website assets."""
from pathlib import Path
from threading import Lock
from tempfile import NamedTemporaryFile
from openpyxl import Workbook, load_workbook
from openpyxl.cell.cell import ILLEGAL_CHARACTERS_RE
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter
from .sheets import HEADERS, FIELDS, TAB

lock = Lock()

def append(filename, record):
    path = Path(filename)
    with lock:
        path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        if path.exists():
            book = load_workbook(path)
            sheet = book[TAB]
            if [cell.value for cell in sheet[1]] != HEADERS:
                raise ValueError('Unexpected workbook headers')
            if any(cell.value == record['id'] for cell in sheet['A']):
                return
        else:
            book = Workbook()
            sheet = book.active
            sheet.title = TAB
            sheet.append(HEADERS)
            sheet.freeze_panes = 'C2'
            for cell in sheet[1]:
                cell.font = Font(bold=True, color='FFFFFF')
                cell.fill = PatternFill('solid', fgColor='183D78')
                sheet.column_dimensions[get_column_letter(cell.column)].width = 36 if cell.column in (1,6,15) else 24
        row = sheet.max_row + 1
        for index, key in enumerate(FIELDS, 1):
            cell = sheet.cell(row, index)
            cell.value = ILLEGAL_CHARACTERS_RE.sub('', str(record[key] or ''))
            cell.data_type = 's'
        sheet.auto_filter.ref = sheet.dimensions
        with NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
            temporary = Path(tmp.name)
        try:
            book.save(temporary)
            temporary.replace(path)
        finally:
            temporary.unlink(missing_ok=True)
