// Mermaid initialization script for GitHub Pages
document.addEventListener('DOMContentLoaded', function() {
    // Configure Mermaid
    mermaid.initialize({
        startOnLoad: true,
        theme: 'default',
        themeVariables: {
            primaryColor: '#0366d6',
            primaryTextColor: '#24292f',
            primaryBorderColor: '#d1d9e0',
            lineColor: '#656d76',
            secondaryColor: '#f6f8fa',
            tertiaryColor: '#ffffff'
        },
        flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
            curve: 'basis'
        },
        sequence: {
            useMaxWidth: true,
            wrap: true,
            height: 400
        },
        gantt: {
            useMaxWidth: true,
            leftPadding: 75,
            rightPadding: 20
        },
        er: {
            useMaxWidth: true,
            entityPadding: 15,
            stroke: '#333333'
        },
        graph: {
            useMaxWidth: true
        }
    });

    // Process all mermaid code blocks
    const mermaidBlocks = document.querySelectorAll('code.language-mermaid, pre code.language-mermaid');
    
    mermaidBlocks.forEach(function(block, index) {
        // Create a div to replace the code block
        const mermaidDiv = document.createElement('div');
        mermaidDiv.classList.add('mermaid');
        mermaidDiv.setAttribute('id', 'mermaid-diagram-' + index);
        
        // Get the mermaid code content
        const code = block.textContent || block.innerText;
        mermaidDiv.textContent = code;
        
        // Replace the code block with the mermaid div
        const parent = block.parentNode;
        if (parent.tagName === 'PRE') {
            parent.parentNode.replaceChild(mermaidDiv, parent);
        } else {
            parent.replaceChild(mermaidDiv, block);
        }
    });

    // Re-render mermaid diagrams
    mermaid.init();
});

// Handle theme changes for better diagram visibility
function updateMermaidTheme() {
    const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (isDark) {
        mermaid.initialize({
            theme: 'dark',
            themeVariables: {
                primaryColor: '#58a6ff',
                primaryTextColor: '#f0f6fc',
                primaryBorderColor: '#30363d',
                lineColor: '#8b949e',
                secondaryColor: '#21262d',
                tertiaryColor: '#0d1117'
            }
        });
    } else {
        mermaid.initialize({
            theme: 'default',
            themeVariables: {
                primaryColor: '#0366d6',
                primaryTextColor: '#24292f',
                primaryBorderColor: '#d1d9e0',
                lineColor: '#656d76',
                secondaryColor: '#f6f8fa',
                tertiaryColor: '#ffffff'
            }
        });
    }
}

// Listen for theme changes
if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateMermaidTheme);
}