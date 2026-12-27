Dim sh, fso, d, l
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
d = fso.GetParentFolderName(WScript.ScriptFullName)
Set l = sh.CreateShortcut(sh.SpecialFolders("Desktop") & "\Roxo.lnk")
l.TargetPath = "wscript.exe"
l.Arguments = """" & d & "\Roxo.vbs"""
l.WorkingDirectory = d
l.IconLocation = d & "\roxo.ico"
l.Description = "Roxo - Quebras e Perdas"
l.Save
MsgBox "Atalho 'Roxo' criado na area de trabalho!" & vbCrLf & "Se mover esta pasta, rode este arquivo de novo.", 64, "Roxo"
