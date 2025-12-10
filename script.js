let networkState = {
    devices: [],
    switches: 0,
    servers: 0,
    firewalls: 0,
    clients: 0,
    nextId: 1
};

document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeSimulator();
});

function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            
            navItems.forEach(nav => nav.classList.remove('active'));
            sections.forEach(section => section.classList.remove('active'));

            this.classList.add('active');
            document.getElementById(sectionId).classList.add('active');
        });
    });
}

function navigateTo(sectionId) {
    const navItem = document.querySelector(`[data-section="${sectionId}"]`);
    if (navItem) {
        navItem.click();
    }
}

function initializeSimulator() {
    const addSwitchBtn = document.getElementById('addSwitchBtn');
    const addServerBtn = document.getElementById('addServerBtn');
    const addClientBtn = document.getElementById('addClientBtn');
    const addFirewallBtn = document.getElementById('addFirewallBtn');
    const resetBtn = document.getElementById('resetBtn');
    const testBtn = document.getElementById('testBtn');

    if (addSwitchBtn) addSwitchBtn.addEventListener('click', () => addDevice('switch'));
    if (addServerBtn) addServerBtn.addEventListener('click', () => addDevice('server'));
    if (addClientBtn) addClientBtn.addEventListener('click', () => addDevice('client'));
    if (addFirewallBtn) addFirewallBtn.addEventListener('click', () => addDevice('firewall'));
    if (resetBtn) resetBtn.addEventListener('click', resetNetwork);
    if (testBtn) testBtn.addEventListener('click', testConnectivity);
}

function addDevice(type) {
    if (networkState.devices.length >= 12) {
        showAlert('⚠️ تم الوصول للحد الأقصى من الأجهزة (12 جهاز)!', 'warning');
        return;
    }

    const device = {
        id: networkState.nextId++,
        type: type,
        ip: generateIP(),
        status: 'متصل',
        position: {
            x: Math.random() * 800 + 100,
            y: Math.random() * 450 + 75
        }
    };

    networkState.devices.push(device);
    
    if (type === 'switch') networkState.switches++;
    if (type === 'server') networkState.servers++;
    if (type === 'firewall') networkState.firewalls++;
    if (type === 'client') networkState.clients++;

    drawDevice(device);
    updateNetworkInfo();
    showAlert(`✓ تم إضافة ${getDeviceLabel(type)} بنجاح!`, 'success');
}

function getDeviceLabel(type) {
    const labels = {
        'switch': 'Switch',
        'server': 'Server',
        'firewall': 'Firewall',
        'client': 'جهاز عميل'
    };
    return labels[type] || type;
}

function generateIP() {
    return `192.168.1.${Math.floor(Math.random() * 200) + 20}`;
}

function drawDevice(device) {
    const svg = document.getElementById('networkCanvas');
    const colors = {
        'switch': '#00ff88',
        'server': '#00d4ff',
        'firewall': '#ff6666',
        'client': '#ffaa00'
    };

    const icons = {
        'switch': '🔀',
        'server': '🖲️',
        'firewall': '🔐',
        'client': '💻'
    };

    const color = colors[device.type];
    const icon = icons[device.type];

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'device-element');
    g.setAttribute('data-id', device.id);

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', device.position.x);
    circle.setAttribute('cy', device.position.y);
    circle.setAttribute('r', '35');
    circle.setAttribute('fill', color);
    circle.setAttribute('opacity', '0.2');
    circle.setAttribute('stroke', color);
    circle.setAttribute('stroke-width', '2');

    const iconText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    iconText.setAttribute('x', device.position.x);
    iconText.setAttribute('y', device.position.y + 8);
    iconText.setAttribute('text-anchor', 'middle');
    iconText.setAttribute('font-size', '24');
    iconText.textContent = icon;

    const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    label.setAttribute('x', device.position.x);
    label.setAttribute('y', device.position.y + 55);
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('font-size', '12');
    label.setAttribute('fill', color);
    label.setAttribute('font-weight', 'bold');
    label.textContent = getDeviceLabel(device.type);

    g.appendChild(circle);
    g.appendChild(iconText);
    g.appendChild(label);
    svg.appendChild(g);

    if (networkState.devices.length > 1) {
        drawConnections();
    }
}

function drawConnections() {
    const svg = document.getElementById('networkCanvas');
    const existingLines = svg.querySelectorAll('line');
    existingLines.forEach(line => line.remove());

    for (let i = 0; i < networkState.devices.length - 1; i++) {
        const from = networkState.devices[i];
        const to = networkState.devices[i + 1];

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', from.position.x);
        line.setAttribute('y1', from.position.y);
        line.setAttribute('x2', to.position.x);
        line.setAttribute('y2', to.position.y);
        line.setAttribute('stroke', '#00ff88');
        line.setAttribute('stroke-width', '2');
        line.setAttribute('opacity', '0.5');
        line.setAttribute('stroke-dasharray', '5,5');
        svg.appendChild(line);
    }
}

function updateNetworkInfo() {
    const deviceCount = document.getElementById('deviceCount');
    const switchCount = document.getElementById('switchCount');
    const serverCount = document.getElementById('serverCount');
    const firewallCount = document.getElementById('firewallCount');
    const devicesList = document.getElementById('devicesList');

    if (deviceCount) deviceCount.textContent = networkState.devices.length;
    if (switchCount) switchCount.textContent = networkState.switches;
    if (serverCount) serverCount.textContent = networkState.servers;
    if (firewallCount) firewallCount.textContent = networkState.firewalls;

    if (devicesList) {
        if (networkState.devices.length === 0) {
            devicesList.innerHTML = '<p style="color: #888; text-align: center;">لا توجد أجهزة حالياً</p>';
        } else {
            let html = '<div style="text-align: right;"><strong style="color: #00ff88; display: block; margin-bottom: 10px;">الأجهزة المتصلة:</strong>';
            networkState.devices.forEach(device => {
                const colors = {
                    'switch': '#00ff88',
                    'server': '#00d4ff',
                    'firewall': '#ff6666',
                    'client': '#ffaa00'
                };
                html += `
                    <div style="padding: 10px; border: 1px solid #2a2a4a; margin: 5px 0; border-radius: 5px; display: flex; justify-content: space-between; align-items: center;">
                        <span style="color: ${colors[device.type]}; font-weight: bold;">${device.id}</span>
                        <span style="color: #888;">${getDeviceLabel(device.type)}</span>
                        <code style="color: #00d4ff; background: rgba(0,212,255,0.1); padding: 5px; border-radius: 3px;">${device.ip}</code>
                    </div>
                `;
            });
            html += '</div>';
            devicesList.innerHTML = html;
        }
    }
}

function resetNetwork() {
    if (confirm('هل أنت متأكد من رغبتك في حذف جميع الأجهزة؟')) {
        networkState = {
            devices: [],
            switches: 0,
            servers: 0,
            firewalls: 0,
            clients: 0,
            nextId: 1
        };

        const svg = document.getElementById('networkCanvas');
        const elements = svg.querySelectorAll('.device-element');
        elements.forEach(el => el.remove());
        
        const lines = svg.querySelectorAll('line');
        lines.forEach(line => line.remove());

        updateNetworkInfo();
        showAlert('✓ تم مسح الشبكة بنجاح!', 'success');
    }
}

function testConnectivity() {
    if (networkState.devices.length === 0) {
        showAlert('⚠️ لا توجد أجهزة لاختبارها!', 'warning');
        return;
    }

    let results = '📊 نتائج اختبار الاتصال:\n\n';
    let failedCount = 0;

    networkState.devices.forEach((device, index) => {
        const isConnected = Math.random() > 0.15;
        const ping = Math.floor(Math.random() * 25) + 10;

        if (isConnected) {
            results += `✓ ${getDeviceLabel(device.type)} ${device.id} (${device.ip})\n   استجابة: ${ping}ms\n\n`;
        } else {
            results += `✗ ${getDeviceLabel(device.type)} ${device.id} (${device.ip})\n   الحالة: غير متصل\n\n`;
            failedCount++;
        }
    });

    if (failedCount === 0) {
        results += '\n✅ جميع الأجهزة متصلة بنجاح!';
    } else {
        results += `\n⚠️ ${failedCount} من ${networkState.devices.length} أجهزة غير متصلة`;
    }

    alert(results);
}

function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        padding: 20px 30px;
        border-radius: 10px;
        font-weight: bold;
        z-index: 10000;
        animation: slideUp 0.3s ease;
        max-width: 400px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
    `;

    if (type === 'success') {
        alertDiv.style.background = 'rgba(0, 255, 136, 0.2)';
        alertDiv.style.border = '2px solid #00ff88';
        alertDiv.style.color = '#00ff88';
    } else if (type === 'warning') {
        alertDiv.style.background = 'rgba(255, 170, 0, 0.2)';
        alertDiv.style.border = '2px solid #ffaa00';
        alertDiv.style.color = '#ffaa00';
    }

    alertDiv.textContent = message;
    document.body.appendChild(alertDiv);

    setTimeout(() => {
        alertDiv.style.animation = 'slideDown 0.3s ease';
        setTimeout(() => alertDiv.remove(), 300);
    }, 3000);
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    @keyframes slideDown {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(30px);
        }
    }

    .device-element {
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .device-element:hover circle {
        opacity: 0.4;
        stroke-width: 3;
    }
`;
document.head.appendChild(style);
