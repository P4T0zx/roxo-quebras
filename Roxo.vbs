Option Explicit
Dim sh, fso, dir, pid, iniciou, n, edge, dados
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
sh.CurrentDirectory = dir
iniciou = False

Function NoAr()
  On Error Resume Next
  Dim h
  Set h = CreateObject("MSXML2.ServerXMLHTTP.6.0")
  h.setTimeouts 700, 700, 700, 700
  h.Open "GET", "http://localhost:3000/api/me", False
  h.Send
  NoAr = (Err.Number = 0)
  Err.Clear
End Function

' Primeira vez: instala dependencias e abre o .env para configurar
If Not fso.FolderExists(dir & "\node_modules\express") Then
  MsgBox "Primeira abertura: vou instalar os componentes. Uma janela vai aparecer rapidamente. Aguarde.", 64, "Roxo"
  sh.Run "cmd /c npm install --ignore-scripts", 1, True
End If
If Not fso.FileExists(dir & "\.env") Then
  fso.CopyFile dir & "\.env.example", dir & "\.env"
  MsgBox "Preencha a senha do MySQL (DB_PASS) e a conta admin (ADMIN_USER / ADMIN_PASS), salve e feche o Bloco de Notas.", 64, "Roxo - Configuracao"
  sh.Run "notepad """ & dir & "\.env""", 1, True
End If

' Liga o servidor escondido (se ainda nao estiver rodando)
If Not NoAr() Then
  Dim w, si
  Set w = GetObject("winmgmts:root\cimv2:Win32_Process")
  Set si = GetObject("winmgmts:root\cimv2:Win32_ProcessStartup").SpawnInstance_
  si.ShowWindow = 0
  w.Create "cmd /c node server.js >> servidor.log 2>&1", dir, si, pid
  iniciou = True
  For n = 1 To 40
    If NoAr() Then Exit For
    WScript.Sleep 750
  Next
  If Not NoAr() Then
    sh.Run "taskkill /PID " & pid & " /T /F", 0, True
    MsgBox "O servidor nao iniciou." & vbCrLf & vbCrLf & "Causas comuns: MySQL desligado ou senha errada no arquivo .env." & vbCrLf & "Detalhes no arquivo servidor.log (na pasta do Roxo).", 16, "Roxo"
    WScript.Quit
  End If
End If

' Abre a janela do app (Edge em modo aplicativo)
edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
If Not fso.FileExists(edge) Then edge = "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
dados = sh.ExpandEnvironmentStrings("%LOCALAPPDATA%") & "\RoxoApp"
sh.Run """" & edge & """ --app=http://localhost:3000 --user-data-dir=""" & dados & """ --no-first-run", 1, True

' Ao fechar a janela, desliga o servidor que este atalho iniciou
If iniciou Then sh.Run "taskkill /PID " & pid & " /T /F", 0, True
