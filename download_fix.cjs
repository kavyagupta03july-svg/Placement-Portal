const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const regex = /onClick=\{\(\) => \(app\.resumePdfUrl \|\| app\.resumeLink\) \? window\.open\(app\.resumePdfUrl \|\| app\.resumeLink, '_blank'\) : alert\('No resume uploaded by student'\)\}/;

const downloadFn = `onClick={async () => {
                          const url = app.resumePdfUrl || app.resumeLink;
                          if (!url) {
                            alert('No resume uploaded by student');
                            return;
                          }
                          try {
                            const res = await fetch(url);
                            const blob = await res.blob();
                            const blobUrl = window.URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = blobUrl;
                            link.download = \`\${app.resolvedName || 'resume'}.pdf\`;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            window.URL.revokeObjectURL(blobUrl);
                          } catch (err) {
                            console.error("Download failed, opening in new tab", err);
                            window.open(url, '_blank');
                          }
                        }}`;

content = content.replace(regex, downloadFn);

fs.writeFileSync('src/App.tsx', content);
