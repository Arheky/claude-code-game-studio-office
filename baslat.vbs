' Starts the local server hidden (it exits by itself if already running) and opens the office in an app window.
Set shell = CreateObject("WScript.Shell")
root = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
shell.Run "node """ & root & "\server\server.mjs""", 0, False
' Wait until the server answers; only then is the key file the one of this run.
For i = 1 To 50
  WScript.Sleep 200
  On Error Resume Next
  Set http = CreateObject("WinHttp.WinHttpRequest.5.1")
  http.Open "GET", "http://127.0.0.1:4517/health", False
  http.Send
  ready = (Err.Number = 0)
  Err.Clear
  On Error GoTo 0
  If ready Then Exit For
Next
' Chrome first, Edge as fallback.
browser = "msedge"
For Each dir In Array("%ProgramFiles%", "%ProgramFiles(x86)%", "%LocalAppData%")
  exe = shell.ExpandEnvironmentStrings(dir & "\Google\Chrome\Application\chrome.exe")
  If CreateObject("Scripting.FileSystemObject").FileExists(exe) Then browser = """" & exe & """" : Exit For
Next
' The key lives in the user's own folder; the page receives it after "#", which is never sent over HTTP.
keyFile = shell.ExpandEnvironmentStrings("%USERPROFILE%") & "\.claude\studyo-ofisi\office-key"
key = ""
Set fso = CreateObject("Scripting.FileSystemObject")
If fso.FileExists(keyFile) Then key = Trim(fso.OpenTextFile(keyFile).ReadAll)
shell.Run browser & " --app=http://127.0.0.1:4517/#key=" & key & " --start-maximized", 1, False
