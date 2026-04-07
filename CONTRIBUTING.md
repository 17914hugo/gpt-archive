# Contributing to GPT-Archive

Thank you for your interest in contributing to GPT-Archive! This document provides guidelines and instructions for contributing.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Coding Standards](#coding-standards)
- [Commit Message Guidelines](#commit-message-guidelines)
- [Pull Request Process](#pull-request-process)

## Code of Conduct

This project and everyone participating in it is governed by our commitment to:

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Accept responsibility and apologize when mistakes happen

## Getting Started

1. Fork the repository on GitHub
2. Clone your fork locally
3. Create a new branch for your feature or bug fix
4. Make your changes
5. Test thoroughly
6. Submit a pull request

## How to Contribute

### Reporting Bugs

Before creating a bug report, please:

- Check if the issue already exists
- Use the latest version of the extension
- Collect information about the bug (browser version, steps to reproduce)

When reporting a bug, include:

- **Clear title and description**
- **Steps to reproduce**
- **Expected behavior**
- **Actual behavior**
- **Screenshots** (if applicable)
- **Browser and version**
- **Extension version**

### Suggesting Features

Feature suggestions are welcome! Please:

- Check if the feature has already been suggested
- Provide a clear use case
- Explain why this feature would be useful

### Contributing Code

#### Areas We Need Help With

- [ ] Re-enabling Projects/Workspace export feature
- [ ] Adding Markdown export format
- [ ] Adding PDF export format
- [ ] Improving image export reliability
- [ ] Adding more language translations
- [ ] Performance optimizations
- [ ] UI/UX improvements

## Development Setup

### Prerequisites

- Chrome or Chromium-based browser
- Git
- Text editor or IDE

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/17914hugo/gpt-archive.git
   cd gpt-archive
   ```

2. **Load the extension in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked"
   - Select the project folder

3. **Make changes and test**
   - Edit files in your editor
   - Refresh the extension in `chrome://extensions/`
   - Test on [chatgpt.com](https://chatgpt.com)

### Project Structure

```
gpt-archive/
├── manifest.json          # Extension manifest
├── _locales/              # Translations
│   ├── en/
│   ├── zh_CN/
│   ├── ja/
│   └── fr/
├── popup/                 # Popup UI
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
├── content/               # Content script
│   └── content.js
├── background/            # Service worker
│   └── background.js
├── icons/                 # Extension icons
└── README.md
```

## Coding Standards

### JavaScript

- Use ES6+ features
- Use semicolons
- Use single quotes for strings
- 2 spaces for indentation
- Max line length: 100 characters

Example:
```javascript
function exampleFunction(param1, param2) {
  const result = param1 + param2;
  return result;
}
```

### Naming Conventions

- **Variables**: camelCase (`myVariable`)
- **Constants**: UPPER_SNAKE_CASE (`MY_CONSTANT`)
- **Functions**: camelCase (`myFunction`)
- **Files**: lowercase with hyphens (`my-file.js`)

### Comments

- Use clear, concise comments
- Comment complex logic
- Use JSDoc for function documentation

```javascript
/**
 * Extracts messages from the current ChatGPT conversation
 * @param {Object} session - Session information
 * @returns {Promise<Array>} Array of message objects
 */
async function extractMessages(session) {
  // Implementation
}
```

### HTML/CSS

- Use semantic HTML elements
- Use BEM naming for CSS classes (optional)
- Avoid inline styles when possible

## Commit Message Guidelines

Use clear, descriptive commit messages:

```
<type>: <subject>

<body>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, no logic change)
- **refactor**: Code refactoring
- **test**: Adding or updating tests
- **chore**: Build process or auxiliary tool changes

### Examples

```
feat: add support for image export

fix: resolve issue with Projects folder detection

docs: update README with new features

style: fix indentation in popup.js
```

## Pull Request Process

1. **Update documentation** if needed
2. **Test your changes** thoroughly
3. **Update the README** if you're adding features
4. **Fill out the pull request template**
5. **Link related issues** using keywords (Fixes #123)

### PR Checklist

- [ ] Code follows the style guidelines
- [ ] Changes are tested on ChatGPT
- [ ] Documentation is updated
- [ ] Commit messages are clear
- [ ] No console errors or warnings
- [ ] Works on latest Chrome version

### Review Process

- Maintainers will review your PR within a few days
- Address any requested changes
- Once approved, your PR will be merged

## Questions?

Feel free to:
- Open an issue for questions
- Join discussions in existing issues
- Contact maintainers

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to GPT-Archive! 🎉
