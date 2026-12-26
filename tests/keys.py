"""Drive native Chrome shortcuts and permission prompts on the disposable X server."""
import ctypes
import os
import sys

display = os.environ.get("DISPLAY")
if not display or display != os.environ.get("PAGEPINS_XVFB") or display in {":0", ":1"}:
    raise SystemExit("Start the private X server with npm run e2e")

x11 = ctypes.CDLL("libX11.so.6")
xtest = ctypes.CDLL("libXtst.so.6")
x11.XOpenDisplay.restype = ctypes.c_void_p
connection = ctypes.c_void_p(x11.XOpenDisplay(None))
if not connection:
    raise SystemExit("Cannot connect to the test X server")


def keycode(name):
    symbol = x11.XStringToKeysym(name.encode())
    code = x11.XKeysymToKeycode(connection, symbol)
    if not code:
        raise ValueError(name)
    return code


for shortcut in sys.argv[1:]:
    codes = [keycode(key) for key in shortcut.split("+")]
    for code in codes:
        xtest.XTestFakeKeyEvent(connection, code, 1, 40)
    for code in reversed(codes):
        xtest.XTestFakeKeyEvent(connection, code, 0, 30)
x11.XSync(connection, 0)
x11.XCloseDisplay(connection)
