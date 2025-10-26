# Navigation Configuration

This directory contains documentation for the Kiosk Menu Service. Below is the structure and navigation guide:

## Documentation Structure

```
docs/
├── _config.yml                 # Jekyll configuration for GitHub Pages
├── index.md                    # Main landing page
├── README.md                   # Project overview and introduction
├── developer-guide.md          # Comprehensive Java developer primer
├── api-endpoints.md           # Complete REST API reference
├── modules-documentation.md   # System modules and components
├── architecture-diagrams.md   # Mermaid system diagrams
├── error-handling.md         # Error codes and exception handling
└── assets/                   # Images and static assets
    └── images/
        ├── logo.png
        └── favicon.ico
```

## Navigation Order

The documentation is organized with the following navigation priority:

1. **index.md** - Main landing page with overview
2. **developer-guide.md** - Developer getting started guide
3. **api-endpoints.md** - REST API reference
4. **modules-documentation.md** - System architecture and modules
5. **architecture-diagrams.md** - Visual system diagrams
6. **error-handling.md** - Error management and codes

## GitHub Pages Setup

To enable GitHub Pages for this documentation:

1. **Repository Settings**:
   - Go to repository Settings → Pages
   - Source: Deploy from a branch
   - Branch: `main`
   - Folder: `/docs`

2. **Custom Domain** (optional):
   - Add CNAME file with your custom domain
   - Configure DNS settings

3. **Theme Configuration**:
   - Using `just-the-docs` remote theme
   - Configured in `_config.yml`

## Local Development

### Option 1: Install Ruby and Jekyll (Recommended)

**Windows Setup:**
```powershell
# Install Ruby using RubyInstaller
# Download from: https://rubyinstaller.org/downloads/
# Choose Ruby+Devkit version (e.g., Ruby+Devkit 3.2.X (x64))

# After installation, open new command prompt and verify:
ruby --version
gem --version

# Install Bundler and Jekyll
gem install bundler jekyll

# Navigate to docs directory
cd docs

# Install dependencies
bundle install

# Serve locally
bundle exec jekyll serve

# View at http://localhost:4000
```

**macOS/Linux Setup:**
```bash
# Install Ruby (if not already installed)
# macOS: brew install ruby
# Linux: sudo apt-get install ruby-full

# Install Jekyll and Bundler
gem install bundler jekyll

# Navigate to docs directory
cd docs

# Install dependencies
bundle install

# Serve locally  
bundle exec jekyll serve

# View at http://localhost:4000
```

### Option 2: Use GitHub Codespaces (No local setup required)

1. Open repository in GitHub
2. Click "Code" → "Codespaces" → "Create codespace on main"
3. In the terminal:
   ```bash
   cd docs
   bundle install
   bundle exec jekyll serve --host 0.0.0.0
   ```
4. Access via the forwarded port

### Option 3: Use Docker (Cross-platform)

```bash
# Create and run Jekyll in Docker
docker run --rm -it \
  -v "$PWD/docs:/srv/jekyll" \
  -p 4000:4000 \
  jekyll/jekyll:latest \
  jekyll serve --watch --host 0.0.0.0
```

### Option 4: Direct File Viewing (Limited functionality)

If you just need to view the Markdown files:
- Open `.md` files directly in VS Code with Markdown preview
- Use online Markdown viewers
- View on GitHub (automatic rendering)

**Note**: Mermaid diagrams and Jekyll-specific features won't work with direct file viewing.

## Content Guidelines

### Markdown Standards
- Use proper heading hierarchy (h1 → h2 → h3)
- Include table of contents for long documents
- Use code blocks with language specification
- Include Mermaid diagrams where helpful

### Cross-References
- Use relative links between documentation files
- Include navigation breadcrumbs in complex sections
- Link to external resources appropriately

### Code Examples
- Provide complete, runnable code examples
- Include both positive and negative test cases
- Show error handling patterns
- Use realistic sample data

## Maintenance

### Regular Updates
- Keep API documentation synchronized with code changes
- Update architecture diagrams when system changes
- Refresh error codes and examples
- Review and update developer setup instructions

### Version Management
- Update version numbers in documentation
- Maintain changelog for significant updates
- Archive old versions when needed
- Tag documentation releases

## Search and Discovery

The documentation includes:
- Full-text search functionality via Jekyll
- SEO optimization for external discovery
- Proper meta tags and descriptions
- Structured navigation for easy browsing

## Feedback and Contributions

- Documentation issues should be reported via GitHub Issues
- Pull requests welcome for documentation improvements
- Follow established style and formatting guidelines
- Test documentation locally before submitting changes