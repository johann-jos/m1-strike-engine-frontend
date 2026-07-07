/* ==========================================================================
   CYBREACH - STRIKE ENGINE CONTROLLER LOGIC (app.js)
   Highly interactive, full-fidelity Single Page Application state engine.
   ========================================================================== */

class StrikeEngineApp {
  constructor() {
    this.activeScreen = 'dashboard';
    this.safetyScore = 98;
    this.safetyMode = 'observe'; // 'observe' or 'enforce'
    this.killSwitchActive = false;
    this.rollbackTriggered = false;
    this.cooldownTime = 15;
    this.simTicker = null;
    this.notifDropdownOpen = false;

    // Static Playbooks
    this.playbooks = [
      {
        id: 'ransomware',
        title: 'Ransomware Core Validation (LockBit/BlackCat)',
        difficulty: 'Advanced',
        risk: 'Critical',
        duration: '12 minutes',
        mitreCount: 14,
        techniques: ['T1595', 'T1003', 'T1021.002', 'T1068', 'T1562.001', 'T1486'],
        desc: 'Validates SOC team containment capabilities and endpoint detection policies against simulated LockBit 3.0 volume shadow delete, LSASS memory dumping, and non-destructive canary file encryptions.',
        payload: {
          playbook_id: "PB-RANSOM-09",
          version: "2.1.0",
          safety_level: "Medium",
          observe_only: true,
          steps: [
            { id: "recon", name: "Reconnaissance: Port Sweep & Host Scan", mitre: "T1595", duration: "1.2s", status: "Success", hash: "8f4c3a28b0f1aef42..." },
            { id: "creds", name: "Credential Access: SAM & LSA Secret Extraction", mitre: "T1003", duration: "2.5s", status: "Success", hash: "d8c1e2f9801264cba..." },
            { id: "lateral", name: "Lateral Movement: Remote Service Creation (RPC)", mitre: "T1021.002", duration: "4.8s", status: "Success", hash: "2a3f8b01e4aef9012..." },
            { id: "escalate", name: "Privilege Escalation: Named Pipe Impersonation", mitre: "T1068", duration: "3.1s", status: "Success", hash: "f9d8c72190847beea..." },
            { id: "evasion", name: "Defense Evasion: Event Log Clean Utility", mitre: "T1562.001", duration: "1.9s", status: "Success", hash: "3c9aef102847ffdea..." },
            { id: "impact", name: "Impact: Shadow Volume Deletion Test", mitre: "T1486", duration: "5.4s", status: "Success", hash: "4d9e0f3128947bcca..." }
          ]
        }
      },
      {
        id: 'cloud',
        title: 'Cloud Takeover (AWS IAM Escalation & Exfiltration)',
        difficulty: 'Intermediate',
        risk: 'High',
        duration: '8 minutes',
        mitreCount: 9,
        techniques: ['T1530', 'T1078.004', 'T1098', 'T1537'],
        desc: 'Evaluates AWS GuardDuty detection speed. Simulates compromised IAM Access Key, creation of temporary policy attachments, metadata service interrogation, and staging of fake S3 buckets.',
        payload: {
          playbook_id: "PB-CLOUD-04",
          version: "1.0.4",
          safety_level: "High",
          observe_only: true,
          steps: [
            { id: "recon", name: "Reconnaissance: IMDSv2 Interrogation", mitre: "T1530", duration: "0.8s", status: "Success", hash: "3c98d7feea201d4fe..." },
            { id: "creds", name: "Credential Access: Metadata Access Keys", mitre: "T1078.004", duration: "1.2s", status: "Success", hash: "f3b0c44298fc1c149..." },
            { id: "lateral", name: "Lateral Movement: STS AssumeRole Tokens", mitre: "T1098", duration: "2.4s", status: "Success", hash: "e3b0c44298fc1c149..." },
            { id: "impact", name: "Impact: Simulated S3 Bucket Staging", mitre: "T1537", duration: "3.1s", status: "Success", hash: "1d4fe3c98d7feea20..." }
          ]
        }
      },
      {
        id: 'phishing',
        title: 'Spear Phishing & Local Credential Access',
        difficulty: 'Easy',
        risk: 'Medium',
        duration: '5 minutes',
        mitreCount: 6,
        techniques: ['T1566.001', 'T1204.002', 'T1003.001'],
        desc: 'Emulates corporate email links directing users to duplicate OAuth applications, checking endpoint agent response to local token cache access and LSASS dumping attempts.',
        payload: {
          playbook_id: "PB-PHISH-01",
          version: "1.1.2",
          safety_level: "Low",
          observe_only: true,
          steps: [
            { id: "recon", name: "Reconnaissance: OSINT Registry Sweep", mitre: "T1566.001", duration: "2.1s", status: "Success", hash: "8d9f0a20e4bc109fa..." },
            { id: "creds", name: "Credential Access: OAuth Token Retrieval", mitre: "T1003.001", duration: "1.8s", status: "Success", hash: "b2c9a10ef4b209aef..." },
            { id: "impact", name: "Impact: Report User Token Leak State", mitre: "T1204.002", duration: "0.5s", status: "Success", hash: "a0cf4b12fe09d784a..." }
          ]
        }
      },
      {
        id: 'supply',
        title: 'Software Supply Chain Poisoning Simulator',
        difficulty: 'Advanced',
        risk: 'Critical',
        duration: '15 minutes',
        mitreCount: 18,
        techniques: ['T1195.002', 'T1553.002', 'T1071.001'],
        desc: 'Simulates compromise of internal artifactory registries, injecting non-destructive diagnostics calls into development builds, and establishing encrypted outbound beacon channels.',
        payload: {
          playbook_id: "PB-CHAIN-11",
          version: "3.0.1",
          safety_level: "Medium",
          observe_only: true,
          steps: [
            { id: "recon", name: "Reconnaissance: Registry Poison Assessment", mitre: "T1195.002", duration: "3.4s", status: "Success", hash: "d8c9a102bc0f1284a..." },
            { id: "creds", name: "Credential Access: Signing Key Verification", mitre: "T1553.002", duration: "2.1s", status: "Success", hash: "c3b0c44298fc1c149..." },
            { id: "lateral", name: "Lateral Movement: Package Injection", mitre: "T1071.001", duration: "6.2s", status: "Success", hash: "f3c98d7feea201d4f..." }
          ]
        }
      },
      {
        id: 'ot',
        title: 'OT Modbus Protocol Controller Abuse',
        difficulty: 'Expert',
        risk: 'Critical',
        duration: '20 minutes',
        mitreCount: 8,
        techniques: ['T0861', 'T0855', 'T0836'],
        desc: 'Simulates attack targeting industrial controls (ICS). Attempts sending non-destructive custom register writes via Modbus/TCP, verifying alert generation in industrial OT monitors.',
        payload: {
          playbook_id: "PB-OT-88",
          version: "1.0.0",
          safety_level: "Low",
          observe_only: true,
          steps: [
            { id: "recon", name: "Reconnaissance: Modbus Register Discovery", mitre: "T0861", duration: "4.5s", status: "Success", hash: "e3b0c44298fc1c149..." },
            { id: "creds", name: "Credential Access: Controller Protocol Bypass", mitre: "T0855", duration: "3.2s", status: "Success", hash: "b2c9a10ef4b209aef..." },
            { id: "impact", name: "Impact: Write Register Safe Verification", mitre: "T0836", duration: "8.1s", status: "Success", hash: "a0cf4b12fe09d784a..." }
          ]
        }
      }
    ];

    // Live Active Engagement State
    this.activeEngagement = {
      id: 'ENG-9042',
      name: 'ENG-9042: Active Breach Simulation (AWS)',
      playbookId: 'ransomware',
      status: 'RUNNING', // 'RUNNING', 'COMPLETED', 'DISENGAGED', 'ROLLING_BACK', 'ROLLED_BACK'
      currentStepIndex: 2, // 'lateral' in progress
      steps: [
        { id: 'recon', name: 'Reconnaissance: Port Sweep & Host Scan', mitre: 'T1595', duration: '1.2s', status: 'Success', hash: 'sha256:7f45b0c4f8d910...' },
        { id: 'creds', name: 'Credential Access: SAM Registry Dump', mitre: 'T1003', duration: '2.5s', status: 'Success', hash: 'sha256:d8c1e2a9b40d12...' },
        { id: 'lateral', name: 'Lateral Movement: RPC Remote Execution', mitre: 'T1021.002', duration: 'Running', status: 'Active', hash: 'Validating segment firewalls...' },
        { id: 'escalate', name: 'Privilege Escalation: Local exploit POC', mitre: 'T1068', duration: 'Pending', status: 'Pending', hash: '--' },
        { id: 'evasion', name: 'Defense Evasion: Process Hollowing', mitre: 'T1562.001', duration: 'Pending', status: 'Pending', hash: '--' },
        { id: 'impact', name: 'Impact: shadow copy deletion scan', mitre: 'T1486', duration: 'Pending', status: 'Pending', hash: '--' },
        { id: 'rollback', name: 'Rollback Decontamination', mitre: 'Safety Module', duration: 'Pending', status: 'Pending', hash: '--' }
      ],
      logs: [
        '[17:52:10] [SYSTEM] Initializing Arena Target Sandbox...',
        '[17:52:11] [SYSTEM] Scope check successfully completed. Target IPs (10.240.12.14) matched safety whitelist.',
        '[17:52:12] [RECON] Starting TCP SYN scan on subnet hosts...',
        '[17:52:13] [RECON] Discovered open ports on target node: 80, 443, 445, 3389.',
        '[17:52:14] [RECON] Reconnaissance step complete. Generated evidence. Hash: 7f45b0c4f8d910...',
        '[17:52:15] [CREDS] Accessing local registry files via SAM dump payload...',
        '[17:52:17] [CREDS] Retrieved hashes for mock Administrator accounts.',
        '[17:52:18] [CREDS] Credential Access step complete. Generated evidence. Hash: d8c1e2a9b40d12...',
        '[17:52:19] [LATERAL] Attempting RPC remote service creation on target 10.240.12.14...',
        '[17:52:21] [LATERAL] Connected to RPC interface. Establishing session auth token...'
      ]
    };

    // Historical Evidence Logs
    this.evidenceList = [
      { timestamp: '2026-07-06T17:40:12Z', id: 'EVID-1478', technique: 'Modbus Write Coils', mitre: 'T0836', severity: 'Critical', hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', status: 'Success', playbook: 'OT Modbus Controller' },
      { timestamp: '2026-07-06T17:35:54Z', id: 'EVID-1472', technique: 'OAuth Token Retrieval', mitre: 'T1003.001', severity: 'Medium', hash: '8d9f0a20e4bc109fa5a9e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b', status: 'Success', playbook: 'Spear Phishing' },
      { timestamp: '2026-07-06T17:20:18Z', id: 'EVID-1469', technique: 'Registry Key Modification', mitre: 'T1098', severity: 'High', hash: 'b2c9a10ef4b209aef4271098f98fc1c149afbf4c8996fb92427ae41e4649b934', status: 'Mitigated', playbook: 'Cloud Takeover' },
      { timestamp: '2026-07-06T17:15:30Z', id: 'EVID-1465', technique: 'IMDSv2 Extraction', mitre: 'T1530', severity: 'High', hash: 'f3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', status: 'Success', playbook: 'Cloud Takeover' },
      { timestamp: '2026-07-06T16:50:45Z', id: 'EVID-1442', technique: 'Volume Shadow Delete', mitre: 'T1486', severity: 'Critical', hash: 'a0cf4b12fe09d784a3c98d7feea201d4fe3b0c44298fc1c149afbf4c8996fb92', status: 'Success', playbook: 'Ransomware Core' }
    ];

    // Real-Time Activity Feed
    this.activityFeed = [
      { type: 'evidence', title: 'Evidence Event Created', desc: 'Committed technique EVID-1478 validation to blockchain ledger.', time: '2 mins ago', severity: 'emerald' },
      { type: 'governor', title: 'Safety Governor Approved', desc: 'Observe-only policy confirmed targets inside 10.240.0.0/16 VPC.', time: '4 mins ago', severity: 'blue' },
      { type: 'redis', title: 'Redis Event Published', desc: 'Queue broadcast `strike.engine.execution.node.progress` successfully delivered.', time: '5 mins ago', severity: 'blue' },
      { type: 'rollback', title: 'Rollback Decontamination Completed', desc: 'Cleaned mock registry and sandbox files from target server hosts.', time: '12 mins ago', severity: 'emerald' },
      { type: 'kill', title: 'Kill Switch Verified', desc: 'Safety health probe confirmed engine responsive to disengagement requests.', time: '15 mins ago', severity: 'emerald' },
      { type: 'creds', title: 'Credential Rotated', desc: 'Rotated session access keys in vault KMS.', time: '20 mins ago', severity: 'orange' }
    ];

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.renderPlaybookLibrary();
    this.renderEvidenceTable();
    this.renderDashboardSteps();
    this.renderActivityFeed();
    this.renderMonitorSteps();
    this.startSimulationTicker();
    
    // Refresh Icons initially
    lucide.createIcons();
  }

  // --- NAVIGATION / SCREEN SWITCHER ---
  navigateTo(screenId) {
    if (this.killSwitchActive && screenId === 'monitor') {
      this.showToast('Strike Engine is currently DISENGAGED. Reset the engine first.', 'error');
      return;
    }

    this.activeScreen = screenId;

    // Toggle active sidebar states
    document.querySelectorAll('.nav-item').forEach(item => {
      if (item.dataset.screen === screenId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Toggle screen views
    document.querySelectorAll('.screen-view').forEach(screen => {
      if (screen.id === `screen-${screenId}`) {
        screen.classList.remove('hidden');
      } else {
        screen.classList.add('hidden');
      }
    });

    // Scroll to top of screens viewport
    document.querySelector('.screens-viewport').scrollTop = 0;

    // Refresh UI elements
    if (screenId === 'dashboard') {
      this.renderDashboardSteps();
      this.updatePipelineNodes();
    } else if (screenId === 'monitor') {
      this.renderMonitorSteps();
      this.scrollMonitorConsole();
    } else if (screenId === 'evidence') {
      this.renderEvidenceTable();
    }

    lucide.createIcons();
  }

  setupEventListeners() {
    // Menu navigation handlers
    document.querySelectorAll('.nav-item[data-screen]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const targetScreen = item.dataset.screen;
        this.navigateTo(targetScreen);
      });
    });

    // Dropdown close when clicking outside
    document.addEventListener('click', (e) => {
      const dropdown = document.getElementById('notificationDropdown');
      const btn = document.querySelector('.icon-btn[title="Notifications"]');
      if (dropdown && btn && !dropdown.contains(e.target) && !btn.contains(e.target)) {
        dropdown.classList.add('hidden');
        this.notifDropdownOpen = false;
      }
    });
  }

  // --- SIMULATION ENGINE TICKER ---
  startSimulationTicker() {
    if (this.simTicker) clearInterval(this.simTicker);

    this.simTicker = setInterval(() => {
      if (this.killSwitchActive || this.rollbackTriggered) return;

      if (this.activeEngagement.status === 'RUNNING') {
        const eng = this.activeEngagement;
        const currentStep = eng.steps[eng.currentStepIndex];

        // 50% chance to advance step
        if (Math.random() > 0.4) {
          // Complete current step
          currentStep.status = 'Success';
          currentStep.duration = (2 + Math.random() * 5).toFixed(1) + 's';
          
          // Generate realistic hash
          const characters = '0123456789abcdef';
          let genHash = 'sha256:';
          for (let i = 0; i < 16; i++) {
            genHash += characters[Math.floor(Math.random() * 16)];
          }
          currentStep.hash = genHash;

          // Write logs
          eng.logs.push(`[${this.getCurrentTimeStr()}] [${currentStep.id.toUpperCase()}] Command execution success. Payload output verified.`);
          eng.logs.push(`[${this.getCurrentTimeStr()}] [${currentStep.id.toUpperCase()}] Emitting event parameters to Redis Stream broker.`);
          
          // Add to activity feed
          this.addActivityItem('evidence', 'Evidence Event Created', `Committed technique validation ${currentStep.mitre} to secure ledger.`, 'Just now', 'emerald');
          
          // Add to evidence list
          this.evidenceList.unshift({
            timestamp: new Date().toISOString(),
            id: `EVID-${1000 + Math.floor(Math.random() * 9000)}`,
            technique: currentStep.name,
            mitre: currentStep.mitre,
            severity: Math.random() > 0.6 ? 'Critical' : 'High',
            hash: genHash.substring(7) + 'a9e3b0c44298fc1c149afbf4c8996fb92',
            status: 'Success',
            playbook: this.playbooks.find(p => p.id === eng.playbookId).title.split(' ')[0]
          });

          // Advance step index
          eng.currentStepIndex++;

          if (eng.currentStepIndex >= eng.steps.length - 1) {
            // Trigger automatic Rollback Stage
            eng.steps[eng.steps.length - 1].status = 'Active';
            eng.steps[eng.steps.length - 1].duration = 'Running';
            eng.currentStepIndex = eng.steps.length - 1;
            eng.logs.push(`[${this.getCurrentTimeStr()}] [SYSTEM] Target validation complete. Triggering automatic cleanup & rollback protocol...`);
            this.showToast('Validation steps complete. Auto-rollback triggered.', 'info');
          } else if (eng.currentStepIndex >= eng.steps.length) {
            // Completed everything
            eng.status = 'COMPLETED';
            eng.logs.push(`[${this.getCurrentTimeStr()}] [SYSTEM] Decontamination complete. Strike Engine disengaged safely.`);
            this.showToast('Breach validation completed successfully.', 'success');
            this.updateKPIs();
          }

          // Update views
          if (this.activeScreen === 'dashboard') {
            this.renderDashboardSteps();
            this.updatePipelineNodes();
          } else if (this.activeScreen === 'monitor') {
            this.renderMonitorSteps();
            this.scrollMonitorConsole();
          }
          this.updateKPIs();
        } else {
          // Simple log progression to keep console alive
          const noiseLogs = [
            `[${this.getCurrentTimeStr()}] [${currentStep.id.toUpperCase()}] Telemetry monitoring check: agent CPU 1.2%, Mem 42MB.`,
            `[${this.getCurrentTimeStr()}] [${currentStep.id.toUpperCase()}] Querying SIEM logs for alert confirmation on ID: ${currentStep.mitre}...`,
            `[${this.getCurrentTimeStr()}] [${currentStep.id.toUpperCase()}] Waiting for detection latency cooldown window...`
          ];
          eng.logs.push(noiseLogs[Math.floor(Math.random() * noiseLogs.length)]);
          
          if (this.activeScreen === 'monitor') {
            this.renderMonitorConsole();
            this.scrollMonitorConsole();
          }
        }
      }
    }, 4000);
  }

  // --- RENDERING ROUTINES ---
  renderPlaybookLibrary() {
    const grid = document.getElementById('playbookLibraryGrid');
    if (!grid) return;

    grid.innerHTML = this.playbooks.map(pb => {
      const riskClass = pb.risk === 'Critical' ? 'badge-red' : pb.risk === 'High' ? 'badge-orange' : 'badge-blue';
      return `
        <div class="playbook-card">
          <div class="card-top">
            <div class="card-meta-row">
              <span class="difficulty-tag text-muted">${pb.difficulty}</span>
              <span class="badge ${riskClass}">${pb.risk} Risk</span>
            </div>
            <h3 class="playbook-card-title">${pb.title}</h3>
            <p class="playbook-card-desc">${pb.desc}</p>
          </div>
          <div class="card-bottom">
            <div class="card-stats-row">
              <span>MITRE Techs: <strong>${pb.mitreCount}</strong></span>
              <span>Est. Duration: <strong>${pb.duration}</strong></span>
            </div>
            <div class="card-actions">
              <button class="btn btn-secondary btn-full" onclick="app.openDrawer('${pb.id}')">View Details</button>
              <button class="btn btn-primary" onclick="app.preselectPlaybook('${pb.id}')" title="Run Playbook">
                <i data-lucide="play"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  renderEvidenceTable() {
    const tbody = document.getElementById('evidenceTableBody');
    if (!tbody) return;

    const severityFilter = document.getElementById('filterSeverity').value;
    const playbookFilter = document.getElementById('filterPlaybook').value;
    const statusFilter = document.getElementById('filterStatus').value;
    const query = document.getElementById('searchQuery').value.toLowerCase();

    const filtered = this.evidenceList.filter(ev => {
      if (severityFilter !== 'all' && ev.severity.toLowerCase() !== severityFilter) return false;
      if (playbookFilter !== 'all' && !ev.playbook.toLowerCase().includes(playbookFilter.toLowerCase())) return false;
      if (statusFilter !== 'all' && ev.status.toLowerCase() !== statusFilter.toLowerCase()) return false;
      if (query) {
        return (
          ev.id.toLowerCase().includes(query) ||
          ev.technique.toLowerCase().includes(query) ||
          ev.mitre.toLowerCase().includes(query) ||
          ev.hash.toLowerCase().includes(query)
        );
      }
      return true;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted" style="text-align: center; padding: 30px;">No matching evidence events discovered in registry ledger.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(ev => {
      const sevBadge = ev.severity === 'Critical' ? 'badge-red' : ev.severity === 'High' ? 'badge-orange' : 'badge-blue';
      const statusBadge = ev.status === 'Success' ? 'badge-emerald' : 'badge-orange';
      const formattedDate = new Date(ev.timestamp).toLocaleTimeString();
      return `
        <tr>
          <td>${formattedDate}</td>
          <td><strong>${ev.id}</strong></td>
          <td>${ev.technique}</td>
          <td><code>${ev.mitre}</code></td>
          <td><span class="badge ${sevBadge}">${ev.severity}</span></td>
          <td><code>${ev.hash.substring(0, 16)}...</code></td>
          <td><span class="badge ${statusBadge}">${ev.status}</span></td>
          <td>
            <button class="icon-btn verification-check" onclick="app.verifyEvidenceHash('${ev.hash}')" title="Verify Immutable SHA-256 Signature">
              <i data-lucide="shield-check"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    lucide.createIcons();
  }

  applyEvidenceFilters() {
    this.renderEvidenceTable();
  }

  renderDashboardSteps() {
    const container = document.getElementById('dashboardStepsContainer');
    if (!container) return;

    const eng = this.activeEngagement;
    container.innerHTML = eng.steps.map((step, idx) => {
      let stepClass = 'step-pending';
      let icon = idx + 1;

      if (step.status === 'Success') {
        stepClass = 'step-success';
        icon = '<i data-lucide="check"></i>';
      } else if (step.status === 'Active') {
        stepClass = 'step-active';
        icon = '<span class="step-spinner"></span>';
      } else if (step.status === 'Bypassed') {
        stepClass = 'step-bypassed';
        icon = '<i data-lucide="minus"></i>';
      }

      const activeLabel = step.status === 'Active' ? 'Running' : step.duration;
      const hashLabel = step.status === 'Active' ? 'Validating...' : step.hash;

      return `
        <div class="timeline-step ${stepClass}">
          <div class="step-circle">${icon}</div>
          <div class="step-info">
            <div class="step-name">${step.name.split(':')[0]}</div>
            <div class="step-meta">${step.mitre} • ${activeLabel}</div>
            <code class="step-hash">${hashLabel.substring(0, 15)}</code>
          </div>
        </div>
      `;
    }).join('');

    lucide.createIcons();
  }

  renderMonitorSteps() {
    const container = document.getElementById('monitorStagesContainer');
    if (!container) return;

    const eng = this.activeEngagement;
    const maxIdx = eng.steps.length;

    container.innerHTML = eng.steps.map((step, idx) => {
      const isCompleted = step.status === 'Success';
      const isActive = step.status === 'Active';
      const stepStateClass = isCompleted ? 'completed' : isActive ? 'active' : 'pending';

      let rightBadge = '';
      if (isCompleted) {
        rightBadge = `<span class="badge badge-emerald">SUCCESS</span>`;
      } else if (isActive) {
        rightBadge = `<span class="badge badge-blue pulse-badge">ACTIVE VALIDATION</span>`;
      } else {
        rightBadge = `<span class="badge badge-gray">PENDING</span>`;
      }

      return `
        <div class="stage-item ${stepStateClass}">
          <div class="stage-icon">
            ${isCompleted ? '<i data-lucide="check" style="width:12px; height:12px;"></i>' : idx + 1}
          </div>
          <div class="stage-body">
            <div class="stage-name-wrap">
              <span class="stage-label-name">${step.name}</span>
              <span class="stage-label-sub">MITRE ATT&CK: <strong>${step.mitre}</strong> • Hash: <code>${step.hash.substring(0, 16)}</code></span>
            </div>
            <div class="stage-status-wrap">
              ${rightBadge}
              <span class="stage-status-time">${isCompleted ? 'Duration: ' + step.duration : isActive ? 'Executing...' : '--'}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    this.renderMonitorConsole();
    
    // Update progress bar
    const fillEl = document.getElementById('monitorProgressBar');
    if (fillEl) {
      const percentage = (eng.currentStepIndex / maxIdx) * 100;
      fillEl.style.width = `${percentage}%`;
    }

    lucide.createIcons();
  }

  renderMonitorConsole() {
    const consoleEl = document.getElementById('monitorConsole');
    if (!consoleEl) return;

    const eng = this.activeEngagement;
    consoleEl.innerHTML = eng.logs.map(log => {
      let logClass = 'system';
      if (log.includes('[RECON]')) logClass = 'system';
      else if (log.includes('[CREDS]') || log.includes('[LATERAL]')) logClass = 'warning';
      else if (log.includes('complete') || log.includes('success')) logClass = 'success';
      else if (log.includes('FAIL') || log.includes('error')) logClass = 'error';

      return `<div class="console-line ${logClass}">${log}</div>`;
    }).join('');
  }

  scrollMonitorConsole() {
    const consoleEl = document.getElementById('monitorConsole');
    if (consoleEl) {
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }
  }

  clearMonitorLogs() {
    this.activeEngagement.logs = [`[${this.getCurrentTimeStr()}] Logs cleared by Analyst.`];
    this.renderMonitorConsole();
    this.showToast('Console history cleared locally.', 'info');
  }

  renderActivityFeed() {
    const feed = document.getElementById('activityFeed');
    if (!feed) return;

    feed.innerHTML = this.activityFeed.map(act => {
      let icon = 'shield';
      if (act.type === 'evidence') icon = 'file-key-2';
      else if (act.type === 'governor') icon = 'user-check';
      else if (act.type === 'redis') icon = 'radio';
      else if (act.type === 'rollback') icon = 'refresh-cw';
      else if (act.type === 'kill') icon = 'skull';
      else if (act.type === 'creds') icon = 'key-round';

      return `
        <div class="activity-item">
          <div class="act-icon ${act.severity}">
            <i data-lucide="${icon}"></i>
          </div>
          <div class="act-details">
            <div class="act-header">
              <span class="act-title">${act.title}</span>
              <span class="act-time">${act.time}</span>
            </div>
            <p class="act-desc">${act.desc}</p>
          </div>
        </div>
      `;
    }).join('');

    lucide.createIcons();
  }

  addActivityItem(type, title, desc, time, severity) {
    this.activityFeed.unshift({ type, title, desc, time, severity });
    if (this.activityFeed.length > 20) this.activityFeed.pop();
    this.renderActivityFeed();
  }

  updatePipelineNodes() {
    // Highlight nodes based on step type
    const nodes = ['arena', 'orchestrator', 'governor', 'executor', 'emitter', 'redis', 'validator', 'assurance', 'report'];
    
    // Remove active class
    nodes.forEach(node => {
      const el = document.getElementById(`node-${node}`);
      if (el) el.classList.remove('active');
    });

    const eng = this.activeEngagement;
    if (eng.status === 'RUNNING') {
      const activeStage = eng.steps[eng.currentStepIndex].id;
      
      // Map step ID to pipeline node
      let nodeToHighlight = 'orchestrator';
      if (activeStage === 'recon') nodeToHighlight = 'arena';
      else if (activeStage === 'creds') nodeToHighlight = 'governor';
      else if (activeStage === 'lateral') nodeToHighlight = 'executor';
      else if (activeStage === 'escalate') nodeToHighlight = 'emitter';
      else if (activeStage === 'evasion') nodeToHighlight = 'redis';
      else if (activeStage === 'impact') nodeToHighlight = 'validator';
      else if (activeStage === 'rollback') nodeToHighlight = 'assurance';

      const el = document.getElementById(`node-${nodeToHighlight}`);
      if (el) el.classList.add('active');
    }
  }

  updateKPIs() {
    const kpiEng = document.getElementById('kpi-engagements');
    const kpiEv = document.getElementById('kpi-evidence');
    const kpiSafety = document.getElementById('kpi-safety');
    const kpiRollback = document.getElementById('kpi-rollback');
    const kpiHealth = document.getElementById('kpi-health');

    if (kpiEng) kpiEng.innerText = this.killSwitchActive ? '0' : (this.activeEngagement.status === 'RUNNING' ? '1' : '0');
    if (kpiEv) kpiEv.innerText = this.evidenceList.length;
    if (kpiSafety) kpiSafety.innerText = `${this.safetyScore}%`;
    if (kpiRollback) kpiRollback.innerText = this.killSwitchActive ? '0/12' : '12/12';

    if (kpiHealth) {
      if (this.killSwitchActive) {
        kpiHealth.innerText = 'DISENGAGED';
        kpiHealth.className = 'kpi-value text-red';
        document.getElementById('health-heart-icon').className = 'text-red';
      } else if (this.safetyScore < 70) {
        kpiHealth.innerText = 'DEGRADED';
        kpiHealth.className = 'kpi-value text-orange';
        document.getElementById('health-heart-icon').className = 'text-orange';
      } else {
        kpiHealth.innerText = 'HEALTHY';
        kpiHealth.className = 'kpi-value text-emerald';
        document.getElementById('health-heart-icon').className = 'text-emerald';
      }
    }
  }

  // --- ACTIONS & DIALOGS ---

  // Safety Governor settings
  showSafetyOverview() {
    const overlay = document.getElementById('modalOverlay');
    const modal = document.getElementById('safetyModal');

    overlay.classList.remove('hidden');
    modal.classList.remove('hidden');

    // Sync gauges
    const progressEl = document.getElementById('modalSafetyProgress');
    const textEl = progressEl.querySelector('.value-container');
    textEl.innerText = `${this.safetyScore}%`;

    // Reset gauge color class
    progressEl.className = 'circular-progress';
    if (this.safetyScore < 70) {
      progressEl.classList.add('red');
      progressEl.style.background = `conic-gradient(var(--color-red) ${this.safetyScore * 3.6}deg, var(--color-bg-base) 0deg)`;
    } else if (this.safetyScore < 90) {
      progressEl.classList.add('orange');
      progressEl.style.background = `conic-gradient(var(--color-orange) ${this.safetyScore * 3.6}deg, var(--color-bg-base) 0deg)`;
    } else {
      progressEl.style.background = `conic-gradient(var(--color-emerald) ${this.safetyScore * 3.6}deg, var(--color-bg-base) 0deg)`;
    }

    const modeBtnObserve = document.getElementById('btnModeObserve');
    const modeBtnEnforce = document.getElementById('btnModeEnforce');
    if (this.safetyMode === 'observe') {
      modeBtnObserve.classList.add('active');
      modeBtnEnforce.classList.remove('active');
    } else {
      modeBtnObserve.classList.remove('active');
      modeBtnEnforce.classList.add('active');
    }

    document.getElementById('cooldownSlider').value = this.cooldownTime;
    document.getElementById('sliderVal').innerText = `${this.cooldownTime} minutes`;

    lucide.createIcons();
  }

  setSafetyMode(mode) {
    this.safetyMode = mode;
    const modeBtnObserve = document.getElementById('btnModeObserve');
    const modeBtnEnforce = document.getElementById('btnModeEnforce');

    if (mode === 'observe') {
      modeBtnObserve.classList.add('active');
      modeBtnEnforce.classList.remove('active');
      this.safetyScore = 98;
      this.showToast('Safety Governor configured: OBSERVE ONLY (Read-Only Mode)', 'info');
    } else {
      modeBtnObserve.classList.remove('active');
      modeBtnEnforce.classList.add('active');
      this.safetyScore = 85;
      this.showToast('Safety Governor configured: ACTIVE ENFORCE (Sandbox Write Allowed)', 'warning');
    }

    // Sync score on dashboard
    this.updateKPIs();
    
    // Update mini governor score
    document.getElementById('mini-governor-score').innerText = `Score: ${this.safetyScore}%`;
    const dot = document.getElementById('mini-governor-dot');
    dot.className = this.safetyScore < 90 ? 'indicator-dot orange' : 'indicator-dot emerald';
    document.getElementById('mini-governor-text').innerText = this.safetyMode === 'observe' ? 'Safety Engaged' : 'Active Enforce';

    // Redraw circular progress inside modal
    const progressEl = document.getElementById('modalSafetyProgress');
    const textEl = progressEl.querySelector('.value-container');
    textEl.innerText = `${this.safetyScore}%`;
    progressEl.className = 'circular-progress';
    if (this.safetyScore < 90) {
      progressEl.classList.add('orange');
      progressEl.style.background = `conic-gradient(var(--color-orange) ${this.safetyScore * 3.6}deg, var(--color-bg-base) 0deg)`;
    } else {
      progressEl.style.background = `conic-gradient(var(--color-emerald) ${this.safetyScore * 3.6}deg, var(--color-bg-base) 0deg)`;
    }
  }

  updateSliderVal(val) {
    this.cooldownTime = val;
    document.getElementById('sliderVal').innerText = `${val} minutes`;
  }

  saveSafetySettings() {
    this.addActivityItem('governor', 'Safety Governor Rules Adjusted', `Assurances score baseline updated. Cooldown window set to ${this.cooldownTime}m.`, 'Just now', 'blue');
    this.closeModal();
    this.showToast('Governor configuration applied.', 'success');
  }

  // General Modal closer
  closeModal() {
    document.getElementById('modalOverlay').classList.add('hidden');
    document.getElementById('safetyModal').classList.add('hidden');
    document.getElementById('rollbackModal').classList.add('hidden');
    document.getElementById('killSwitchModal').classList.add('hidden');
  }

  // Rollback Engine actions
  triggerRollbackModal() {
    const overlay = document.getElementById('modalOverlay');
    const modal = document.getElementById('rollbackModal');

    overlay.classList.remove('hidden');
    modal.classList.remove('hidden');

    document.getElementById('rollbackEngagementTarget').innerText = this.activeEngagement.name;
    document.getElementById('rollbackProgressBar').classList.add('hidden');
    document.getElementById('rollbackProgressBarFill').style.width = '0%';
  }

  triggerImmediateRollback() {
    this.triggerRollbackModal();
  }

  executeDecontamination() {
    this.rollbackTriggered = true;
    const progressContainer = document.getElementById('rollbackProgressBar');
    const fill = document.getElementById('rollbackProgressBarFill');
    
    progressContainer.classList.remove('hidden');

    let width = 0;
    const interval = setInterval(() => {
      width += 10;
      fill.style.width = `${width}%`;

      if (width >= 100) {
        clearInterval(interval);
        this.rollbackTriggered = false;
        
        // Update active engagement
        this.activeEngagement.status = 'ROLLED_BACK';
        this.activeEngagement.logs.push(`[${this.getCurrentTimeStr()}] [ROLLBACK] Automated rollback decontamination complete. Host states fully normalized.`);
        
        this.addActivityItem('rollback', 'Rollback Engine Execution', `Cleaned 12 targets successfully for engagement ${this.activeEngagement.id}.`, 'Just now', 'emerald');
        this.closeModal();
        this.showToast('State decontamination completed.', 'success');
        
        this.navigateTo('dashboard');
        this.updateKPIs();
      }
    }, 200);
  }

  // Emergency Kill Switch
  triggerKillSwitch() {
    const overlay = document.getElementById('modalOverlay');
    const modal = document.getElementById('killSwitchModal');

    overlay.classList.remove('hidden');
    modal.classList.remove('hidden');
  }

  executeEmergencyKillSwitch() {
    this.killSwitchActive = true;
    this.activeEngagement.status = 'DISENGAGED';
    this.activeEngagement.logs.push(`[${this.getCurrentTimeStr()}] [CRITICAL] EMERGENCY KILL SWITCH INITIATED. TERMINATING AGENTS.`);
    
    this.addActivityItem('kill', 'Emergency Disengagement Triggered', 'All execution pipelines killed instantly. Revoking credential scopes.', 'Just now', 'red');
    this.closeModal();
    this.showToast('Strike Engine disengaged. Critical containment active.', 'error');
    
    // Update footer indicators
    const healthBadge = document.getElementById('system-health-badge');
    if (healthBadge) {
      healthBadge.innerText = 'ENGINE DISENGAGED (KILL SWITCH)';
      healthBadge.className = 'status-tag kill';
    }

    const pulseMenu = document.getElementById('menu-strike-pulse');
    if (pulseMenu) {
      pulseMenu.className = 'pulse-dot status-active-dot stopped';
    }

    const miniGovDot = document.getElementById('mini-governor-dot');
    if (miniGovDot) {
      miniGovDot.className = 'indicator-dot red';
    }
    const miniGovText = document.getElementById('mini-governor-text');
    if (miniGovText) {
      miniGovText.innerText = 'ENGINE STOPPED';
    }

    // Go to dashboard
    this.navigateTo('dashboard');
    this.updateKPIs();
  }

  // Reset engine after Kill Switch
  resetEngine() {
    this.killSwitchActive = false;
    this.activeEngagement.status = 'COMPLETED';
    this.showToast('Strike Engine controller restarted. Safety boundaries verified.', 'success');

    const healthBadge = document.getElementById('system-health-badge');
    if (healthBadge) {
      healthBadge.innerText = 'SYSTEM HEALTH: SECURE';
      healthBadge.className = 'status-tag ok';
    }

    const pulseMenu = document.getElementById('menu-strike-pulse');
    if (pulseMenu) {
      pulseMenu.className = 'pulse-dot status-active-dot';
    }

    const miniGovDot = document.getElementById('mini-governor-dot');
    if (miniGovDot) {
      miniGovDot.className = 'indicator-dot emerald';
    }
    const miniGovText = document.getElementById('mini-governor-text');
    if (miniGovText) {
      miniGovText.innerText = 'Safety Engaged';
    }

    this.updateKPIs();
  }

  // --- PLAYBOOK DETAILS DRAWER ---
  openDrawer(playbookId) {
    const pb = this.playbooks.find(p => p.id === playbookId);
    if (!pb) return;

    document.getElementById('drawerOverlay').classList.remove('hidden');
    const drawer = document.getElementById('playbookDrawer');
    drawer.classList.remove('hidden');

    document.getElementById('drawerPlaybookTitle').innerText = pb.title;
    document.getElementById('drawerPlaybookDescription').innerText = pb.desc;
    document.getElementById('drawerPlaybookDuration').innerText = pb.duration;
    document.getElementById('drawerPlaybookTacticCount').innerText = `${pb.mitreCount} Techniques`;
    
    const riskBadge = document.getElementById('drawerPlaybookRisk');
    riskBadge.innerText = pb.risk;
    riskBadge.className = 'badge';
    riskBadge.classList.add(pb.risk === 'Critical' ? 'badge-red' : pb.risk === 'High' ? 'badge-orange' : 'badge-blue');

    // Render JSON Payload
    document.getElementById('drawerPlaybookJSON').innerText = JSON.stringify(pb.payload, null, 2);

    // Setup Run Action
    const runBtn = document.getElementById('drawerRunButton');
    runBtn.onclick = () => {
      this.closeDrawer();
      this.preselectPlaybook(pb.id);
    };

    lucide.createIcons();
  }

  closeDrawer() {
    document.getElementById('drawerOverlay').classList.add('hidden');
    document.getElementById('playbookDrawer').classList.add('hidden');
  }

  preselectPlaybook(playbookId) {
    this.navigateTo('wizard');
    const select = document.getElementById('playbookSelect');
    if (select) {
      select.value = playbookId;
      this.updateWizardPlaybookMeta();
    }
  }

  // --- WIZARD ENGAGEMENT CREATION ---
  updateWizardPlaybookMeta() {
    const id = document.getElementById('playbookSelect').value;
    const pb = this.playbooks.find(p => p.id === id);
    if (!pb) return;

    document.getElementById('wizard-playbook-risk').innerText = `Risk Score: ${pb.risk}`;
    const badge = document.getElementById('wizard-playbook-risk');
    badge.className = 'badge';
    badge.classList.add(pb.risk === 'Critical' ? 'badge-red' : pb.risk === 'High' ? 'badge-orange' : 'badge-blue');

    document.getElementById('wizard-playbook-duration').innerText = pb.duration;
    document.getElementById('wizard-playbook-mitre').innerText = `${pb.mitreCount} distinct techniques mapped`;

    // Dynamically render technique tags in preview
    const chipsContainer = document.querySelector('.mitre-tactics-chips');
    chipsContainer.innerHTML = pb.techniques.map(tech => `<span class="chip">${tech}</span>`).join('');
  }

  launchWizardEngagement(e) {
    e.preventDefault();

    if (this.killSwitchActive) {
      this.showToast('Cannot launch simulation. Engine disengaged by emergency Kill Switch.', 'error');
      return;
    }

    const name = document.getElementById('engagementName').value;
    const playbookId = document.getElementById('playbookSelect').value;
    const mode = document.querySelector('input[name="executionMode"]:checked').value;
    const subnets = document.getElementById('targetScope').value;
    const cooldown = document.getElementById('rollbackTime').value;

    const pb = this.playbooks.find(p => p.id === playbookId);

    // Build steps from playbook JSON template
    const newSteps = pb.payload.steps.map(step => ({
      id: step.id,
      name: step.name,
      mitre: step.mitre,
      duration: 'Pending',
      status: 'Pending',
      hash: '--'
    }));
    
    // Inject Rollback stage at end
    newSteps.push({
      id: 'rollback',
      name: 'Decontamination: Rollback Sandbox Modifications',
      mitre: 'Safety Module',
      duration: 'Pending',
      status: 'Pending',
      hash: '--'
    });

    // Mark first step active
    newSteps[0].status = 'Active';
    newSteps[0].duration = 'Running';

    this.activeEngagement = {
      id: `ENG-${1000 + Math.floor(Math.random() * 9000)}`,
      name: `${name} (Active)`,
      playbookId: playbookId,
      status: 'RUNNING',
      currentStepIndex: 0,
      steps: newSteps,
      logs: [
        `[${this.getCurrentTimeStr()}] [SYSTEM] Creating new autonomous verification container session...`,
        `[${this.getCurrentTimeStr()}] [SYSTEM] Bound credentials source KMS key.`,
        `[${this.getCurrentTimeStr()}] [SYSTEM] Checked safety scope whitelist boundaries against: ${subnets}`,
        `[${this.getCurrentTimeStr()}] [SYSTEM] Execution mode policy: ${mode.toUpperCase()} ONLY. Cooldown: ${cooldown} minutes.`,
        `[${this.getCurrentTimeStr()}] [${newSteps[0].id.toUpperCase()}] Initializing validation payload...`
      ]
    };

    // Update safety values based on mode
    this.safetyMode = mode;
    this.safetyScore = mode === 'observe' ? 98 : 85;

    this.showToast(`Simulation launched: ${name}`, 'success');
    
    // Jump straight to Live Monitor screen
    this.navigateTo('monitor');
  }

  // --- GENERAL TOAST NOTIFICATIONS ---
  showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'info';
    if (type === 'success') icon = 'check-circle';
    else if (type === 'warning') icon = 'alert-triangle';
    else if (type === 'error') icon = 'alert-octagon';

    toast.innerHTML = `
      <i data-lucide="${icon}"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);
    lucide.createIcons();

    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => {
        toast.remove();
      }, 250);
    }, 4000);
  }

  // --- NOTIFICATION TELEMETRY MENU ---
  toggleNotifications() {
    const dropdown = document.getElementById('notificationDropdown');
    if (!dropdown) return;

    this.notifDropdownOpen = !this.notifDropdownOpen;
    if (this.notifDropdownOpen) {
      dropdown.classList.remove('hidden');
    } else {
      dropdown.classList.add('hidden');
    }
  }

  clearNotifications() {
    const list = document.getElementById('notificationList');
    if (list) {
      list.innerHTML = `<div class="text-center text-muted" style="padding: 20px; text-align: center; font-size: 0.78rem;">Telemetry stream clear. No active alerts.</div>`;
    }
    const badge = document.getElementById('notif-badge');
    if (badge) badge.classList.add('hidden');
    this.showToast('Notification logs cleared.', 'info');
  }

  // --- EVIDENCE VERIFICATION ---
  verifyEvidenceHash(hash) {
    this.showToast('Querying ledger contract registry...', 'info');
    setTimeout(() => {
      this.showToast(`Verification Successful. Hash ${hash.substring(0, 16)}... is verified and sealed on the immutable log ledger.`, 'success');
    }, 800);
  }

  exportEvidenceCSV() {
    this.showToast('Exporting audit records as CSV...', 'success');
    setTimeout(() => {
      // Simulate file download
      const csvContent = "data:text/csv;charset=utf-8,Timestamp,EvidenceID,Technique,MITRE_ID,Severity,SHA256,Status\n" +
        this.evidenceList.map(ev => `"${ev.timestamp}","${ev.id}","${ev.technique}","${ev.mitre}","${ev.severity}","${ev.hash}","${ev.status}"`).join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `CyBreach_Evidence_Audit_${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 1000);
  }

  // --- AUXILIARY HELPERS ---
  getCurrentTimeStr() {
    const d = new Date();
    return d.toTimeString().split(' ')[0];
  }
}

// Global App instantiation
window.app = new StrikeEngineApp();
