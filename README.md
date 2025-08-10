# Vokabulum

Eine Anwendung zum Erlernen von Vokabeln in verschiedenen Sprachen.

## Projekt auf GitHub hochladen

Um dieses Projekt auf GitHub hochzuladen, folge bitte diesen Schritten:

### 1. Erstelle ein Repository auf GitHub

1. Gehe zu [GitHub](https://github.com) und melde dich mit deinem Konto an.
2. Klicke auf das '+' Symbol in der oberen rechten Ecke und wähle "New repository".
3. Gib "Vokabulum-trae" als Repository-Namen ein.
4. Wähle, ob das Repository öffentlich oder privat sein soll.
5. Klicke auf "Create repository" (erstelle KEIN README, .gitignore oder Lizenz).

### 2. Authentifizierung einrichten

#### Option 1: GitHub CLI verwenden (empfohlen)

Wenn du GitHub CLI installieren möchtest:

```bash
# Installiere GitHub CLI (für macOS mit Homebrew)
brew install gh

# Melde dich an
gh auth login

# Verbinde dein lokales Repository mit GitHub und pushe den Code
gh repo create lelonario/Vokabulum-trae --public --source=. --push
```

#### Option 2: SSH-Schlüssel erstellen und verwenden

```bash
# Erstelle einen SSH-Schlüssel
ssh-keygen -t ed25519 -C "deine-email@beispiel.com"

# Starte den SSH-Agenten im Hintergrund
eval "$(ssh-agent -s)"

# Füge deinen SSH-Schlüssel zum SSH-Agenten hinzu
ssh-add ~/.ssh/id_ed25519

# Kopiere den öffentlichen Schlüssel in die Zwischenablage
cat ~/.ssh/id_ed25519.pub | pbcopy
```

Füge dann den kopierten Schlüssel zu deinem GitHub-Konto hinzu:
1. Gehe zu GitHub → Settings → SSH and GPG keys → New SSH key
2. Füge den kopierten Schlüssel ein und speichere

Dann ändere die Remote-URL und pushe den Code:

```bash
git remote set-url origin git@github.com:lelonario/Vokabulum-trae.git
git push -u origin main
```

#### Option 3: Personal Access Token verwenden

1. Gehe zu GitHub → Settings → Developer settings → Personal access tokens → Generate new token
2. Wähle mindestens den Scope "repo"
3. Kopiere das generierte Token

Dann verwende das Token für die Authentifizierung:

```bash
# Setze die Remote-URL mit dem Token
git remote set-url origin https://lelonario:<DEIN_TOKEN>@github.com/lelonario/Vokabulum-trae.git
git push -u origin main
```

### 3. Überprüfe dein Repository

Besuche `https://github.com/lelonario/Vokabulum-trae`, um zu überprüfen, ob dein Code erfolgreich hochgeladen wurde.