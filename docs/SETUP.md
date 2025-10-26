# Documentation Setup Guide

This guide helps you set up the documentation site locally for the Kiosk Menu Service.

## Quick Start (GitHub Pages)

The easiest way to view the documentation is via GitHub Pages (no local setup required):

1. **Enable GitHub Pages** in repository settings:
   - Go to Settings → Pages
   - Source: "Deploy from a branch" 
   - Branch: `main`, Folder: `/docs`

2. **Access online**: `https://tillster.github.io/kiosk-menu-service/`

## Local Development Setup

### Prerequisites Check

First, check if you have Ruby installed:

```bash
# Check Ruby installation
ruby --version
gem --version
bundle --version
```

If any of these commands fail, you need to install Ruby first.

### Ruby Installation

#### Windows
1. **Download RubyInstaller**: https://rubyinstaller.org/downloads/
2. **Choose**: Ruby+Devkit version (e.g., Ruby+Devkit 3.2.X x64)
3. **Run installer** and follow the setup wizard
4. **Restart terminal** after installation

#### macOS
```bash
# Using Homebrew (recommended)
brew install ruby

# Or using rbenv
brew install rbenv
rbenv install 3.2.0
rbenv global 3.2.0
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install ruby-full build-essential zlib1g-dev

# Add gems to PATH (add to ~/.bashrc)
echo '# Install Ruby Gems to ~/gems' >> ~/.bashrc
echo 'export GEM_HOME="$HOME/gems"' >> ~/.bashrc
echo 'export PATH="$HOME/gems/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

### Jekyll Setup

Once Ruby is installed:

```bash
# Install Jekyll and Bundler
gem install bundler jekyll

# Navigate to docs directory
cd docs

# Install project dependencies
bundle install

# Start the development server
bundle exec jekyll serve

# Open browser to http://localhost:4000
```

## Alternative Solutions

### 1. Use Docker (No Ruby installation needed)

```bash
# Run Jekyll in Docker container
docker run --rm -it \
  -v "$PWD:/srv/jekyll" \
  -p 4000:4000 \
  jekyll/jekyll:latest \
  jekyll serve --watch --host 0.0.0.0
```

### 2. Use GitHub Codespaces

1. Open the repository on GitHub.com
2. Click "Code" → "Codespaces" → "Create codespace on main"
3. Wait for the environment to load
4. In the terminal:
   ```bash
   cd docs
   bundle install
   bundle exec jekyll serve --host 0.0.0.0
   ```
5. Access via the forwarded port (usually port 4000)

### 3. Use VS Code Dev Containers

If you have Docker and VS Code with the Dev Containers extension:

1. Open repository in VS Code
2. Use Command Palette: "Dev Containers: Reopen in Container"
3. Choose "Jekyll" from the available containers
4. Follow the Jekyll setup steps above

### 4. View Markdown Files Directly

For basic viewing (limited functionality):
- Open `.md` files in VS Code with Markdown preview
- View files directly on GitHub (automatic rendering)
- Use online Markdown viewers

**Note**: Mermaid diagrams and Jekyll-specific features won't work with direct viewing.

## Troubleshooting

### Common Issues

#### "bundle: command not found"
- **Solution**: Install Ruby and Bundler first
- **Windows**: Use RubyInstaller from rubyinstaller.org
- **macOS/Linux**: Use package manager or rbenv

#### "Permission denied" errors
- **Windows**: Run PowerShell/Command Prompt as Administrator
- **macOS/Linux**: Use `sudo` or set up proper gem paths

#### Jekyll build errors
```bash
# Clear Jekyll cache and rebuild
bundle exec jekyll clean
bundle exec jekyll build
bundle exec jekyll serve
```

#### Bundler version conflicts
```bash
# Update Bundler
gem update bundler

# If still having issues, reinstall
gem uninstall bundler
gem install bundler
```

### Getting Help

1. **Check Ruby installation**:
   ```bash
   ruby --version    # Should show Ruby 2.7 or higher
   gem --version     # Should show RubyGems version
   bundle --version  # Should show Bundler version
   ```

2. **Verify Gemfile exists**: The `docs/Gemfile` should be present

3. **Check bundle install output**: Look for specific error messages

4. **Try alternative methods**: Docker or GitHub Codespaces if local setup fails

## File Structure

After successful setup, your docs directory should contain:

```
docs/
├── Gemfile                    # Ruby dependencies
├── Gemfile.lock              # Locked dependency versions (auto-generated)
├── _config.yml               # Jekyll configuration
├── _site/                    # Generated site (auto-generated)
├── .bundle/                  # Bundler cache (auto-generated)
├── index.md                  # Main page
├── *.md                      # Documentation pages
└── assets/                   # Static assets
```

## Development Workflow

1. **Make changes** to `.md` files
2. **Auto-reload**: Jekyll watches for changes automatically
3. **View changes**: Refresh browser to see updates
4. **Build for production**: `bundle exec jekyll build`

The local server supports:
- ✅ Live reload on file changes
- ✅ Mermaid diagram rendering
- ✅ Full-text search
- ✅ Navigation testing
- ✅ Theme customization preview