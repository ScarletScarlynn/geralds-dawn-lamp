export function createJointJar(museum) {
  const caseFile = document.createElement('aside');
  caseFile.style.position = 'absolute';
  caseFile.style.top = '16px';
  caseFile.style.right = '16px';
  caseFile.style.width = 'min(340px, 42vw)';
  caseFile.style.maxHeight = '70vh';
  caseFile.style.padding = '12px';
  caseFile.style.background = 'rgba(20,15,30,0.85)';
  caseFile.style.border = '1px solid #3b3450';
  caseFile.style.borderRadius = '12px';
  caseFile.style.color = '#e8dcc8';
  caseFile.style.display = 'flex';
  caseFile.style.flexDirection = 'column';
  caseFile.style.gap = '8px';
  caseFile.style.zIndex = '10';
  caseFile.style.overflow = 'hidden';
  caseFile.style.backdropFilter = 'blur(4px)';
  caseFile.setAttribute('aria-label', 'Joint jar incident log');

  const jarHeader = document.createElement('div');
  jarHeader.style.display = 'flex';
  jarHeader.style.justifyContent = 'space-between';
  jarHeader.style.alignItems = 'baseline';
  const jarTitle = document.createElement('h1');
  jarTitle.textContent = 'Joint Jar';
  jarTitle.style.margin = '0';
  jarTitle.style.fontSize = '1.1rem';
  const jarCount = document.createElement('span');
  jarCount.textContent = '0 crumbs';
  jarCount.style.fontSize = '0.85rem';
  jarCount.style.opacity = '0.8';
  jarHeader.appendChild(jarTitle);
  jarHeader.appendChild(jarCount);

  const incidentList = document.createElement('ul');
  incidentList.style.listStyle = 'none';
  incidentList.style.margin = '0';
  incidentList.style.padding = '0';
  incidentList.style.overflowY = 'auto';
  incidentList.style.flex = '1';
  incidentList.style.maxHeight = 'calc(70vh - 100px)';

  const restartBtn = document.createElement('button');
  restartBtn.textContent = 'Restart at sunrise';
  restartBtn.style.padding = '6px 10px';
  restartBtn.style.background = '#f7c86b';
  restartBtn.style.color = '#0d0a14';
  restartBtn.style.border = 'none';
  restartBtn.style.borderRadius = '6px';
  restartBtn.style.cursor = 'pointer';
  restartBtn.style.fontWeight = 'bold';
  restartBtn.hidden = true;

  caseFile.appendChild(jarHeader);
  caseFile.appendChild(incidentList);
  caseFile.appendChild(restartBtn);
  museum.appendChild(caseFile);

  function formatIncident(incident) {
    const when = Math.round(incident.timestamp || 0);
    if (incident.type === 'wrong-lamp') return `bonked lamp ${incident.lampIndex} while waiting for lamp ${incident.expected} (${when}s)`;
    if (incident.type === 'rope-bump') return `rope bump at ${when}s`;
    if (incident.type === 'wobble') return `a wobbly moment at ${when}s`;
    return `sleepy mishap at ${when}s`;
  }

  let lastState = null;
  function update(state) {
    if (state === lastState) return;
    lastState = state;
    jarCount.textContent = `${state.incidents.length} crumb${state.incidents.length === 1 ? '' : 's'}`;
    incidentList.innerHTML = '';
    for (const incident of state.incidents) {
      const li = document.createElement('li');
      li.textContent = formatIncident(incident);
      li.style.padding = '4px 0';
      li.style.borderBottom = '1px solid #2a1f3a';
      incidentList.appendChild(li);
    }
    incidentList.scrollTop = incidentList.scrollHeight;
    restartBtn.hidden = !(state.nextIndex >= 8);
  }

  function showRestart() { restartBtn.hidden = false; }
  function hideRestart() { restartBtn.hidden = true; }

  return { update, restartBtn, showRestart, hideRestart };
}
