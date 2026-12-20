"""Append contact enquiries to the linked tab, keyed by CRM enquiry ID."""
import logging
import requests
import re
import os
import threading
import time
from urllib.parse import quote

SHEET_ID = os.getenv('GOOGLE_SHEET_ID', '')
TAB = 'VS Agency Enquiries'
FIELDS = ('id', 'created', 'name', 'mobile', 'whatsapp', 'email', 'business',
          'industry', 'city', 'website', 'package', 'budget', 'features',
          'callback', 'description', 'consent', 'source', 'attribution')
HEADERS = ['Enquiry ID', 'Submitted (UTC)', 'Full name', 'Mobile', 'WhatsApp',
           'Email', 'Business', 'Industry', 'City', 'Website', 'Package',
           'Budget', 'Required features', 'Callback', 'Description', 'Consent',
           'Source', 'UTM parameters']
lock = threading.Lock()


def write_row(session, record):
    base = 'https://sheets.googleapis.com/v4/spreadsheets/' + (os.getenv('GOOGLE_SHEET_ID') or SHEET_ID)

    def request(method, path='', **kwargs):
        result = session.request(method, base + path, timeout=12, **kwargs)
        result.raise_for_status()
        return result.json()

    tabs = request('GET', params={'fields': 'sheets(properties(sheetId,title))'})
    target = next((s['properties']['title'] for s in tabs['sheets']
                   if s['properties'].get('sheetId') == 0), None)
    if not target:
        raise ValueError('The linked worksheet gid=0 was not found')
    values = '/values/' + quote("'" + target.replace("'", "''") + "'!", safe='')
    header = request('GET', values + '1:1').get('values', [])
    if header and header != [HEADERS]:
        raise ValueError('Unexpected headers in enquiries tab')
    if not header:
        request('PUT', values + 'A1:R1', params={'valueInputOption': 'RAW'},
                json={'values': [HEADERS]})
    existing = request('GET', values + 'A:A').get('values', [])
    if any(row and row[0] == record['id'] for row in existing):
        return
    request('POST', values + 'A:R:append',
            params={'valueInputOption': 'RAW', 'insertDataOption': 'INSERT_ROWS'},
            json={'values': [[str(record[k] or '') for k in FIELDS]]})


def configured():
    return bool(os.getenv('GOOGLE_APPLICATION_CREDENTIALS') or
                (os.getenv('SHEETS_WEB_APP_URL') and os.getenv('SHEETS_TOKEN')))


def post_script(url, record):
    if not re.fullmatch(r'https://script\.google\.com/macros/s/[a-zA-Z0-9_-]+/exec', url):
        raise ValueError('Invalid Apps Script deployment URL')
    data = dict(token=os.environ['SHEETS_TOKEN'],
                row=[str(record[k] or '') for k in FIELDS])
    response = requests.post(url, json=data, timeout=25, allow_redirects=False)
    if response.status_code in (302, 303):
        location = response.headers['Location']
        if not location.startswith('https://script.googleusercontent.com/'):
            raise ValueError('Apps Script authorization required')
        response = requests.get(location, timeout=15, allow_redirects=False)
    response.raise_for_status()
    if response.json().get('ok') is not True:
        raise ValueError('Check deployment token and worksheet headers')


def sync(record):
    from google.oauth2.service_account import Credentials
    from google.auth.transport.requests import AuthorizedSession
    for attempt in range(3):
        try:
            if url := os.getenv('SHEETS_WEB_APP_URL'):
                post_script(url, record)
                return True
            credentials = Credentials.from_service_account_file(
                os.environ['GOOGLE_APPLICATION_CREDENTIALS'],
                scopes=['https://www.googleapis.com/auth/spreadsheets'])
            with lock, AuthorizedSession(credentials) as session:
                write_row(session, record)
            return True
        except Exception as exc:
            logging.warning('Sheets sync failed for %s (%s)', record['id'], type(exc).__name__)
            if attempt < 2:
                time.sleep(2 ** attempt)
    return False
