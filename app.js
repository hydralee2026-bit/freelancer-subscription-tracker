// Freelancer Subscription Tracker - Main App
const App = {
    tools: [],
    settings: {
        reminderDays: 7,
        browserNotifications: false,
        emailNotification: ''
    },
    templates: [
        {
            name: '设计师全家桶',
            icon: '🎨',
            tools: [
                { name: 'Figma', price: 15, cycle: 'monthly', category: 'design', url: 'https://figma.com' },
                { name: 'Adobe Creative Cloud', price: 54.99, cycle: 'monthly', category: 'design', url: 'https://adobe.com' },
                { name: 'Notion', price: 10, cycle: 'monthly', category: 'productivity', url: 'https://notion.so' },
                { name: 'Dropbox', price: 11.99, cycle: 'monthly', category: 'productivity', url: 'https://dropbox.com' }
            ]
        },
        {
            name: '开发者工具',
            icon: '💻',
            tools: [
                { name: 'GitHub Pro', price: 4, cycle: 'monthly', category: 'development', url: 'https://github.com' },
                { name: 'JetBrains All Products', price: 24.90, cycle: 'monthly', category: 'development', url: 'https://jetbrains.com' },
                { name: 'Vercel Pro', price: 20, cycle: 'monthly', category: 'development', url: 'https://vercel.com' },
                { name: 'ChatGPT Plus', price: 20, cycle: 'monthly', category: 'productivity', url: 'https://chat.openai.com' },
                { name: 'Notion', price: 10, cycle: 'monthly', category: 'productivity', url: 'https://notion.so' }
            ]
        },
        {
            name: '营销必备',
            icon: '📢',
            tools: [
                { name: 'Mailchimp', price: 13, cycle: 'monthly', category: 'marketing', url: 'https://mailchimp.com' },
                { name: 'Buffer', price: 15, cycle: 'monthly', category: 'marketing', url: 'https://buffer.com' },
                { name: 'Canva Pro', price: 12.99, cycle: 'monthly', category: 'design', url: 'https://canva.com' },
                { name: 'Grammarly', price: 12, cycle: 'monthly', category: 'productivity', url: 'https://grammarly.com' }
            ]
        },
        {
            name: '效率至上',
            icon: '⚡',
            tools: [
                { name: 'Notion', price: 10, cycle: 'monthly', category: 'productivity', url: 'https://notion.so' },
                { name: 'Slack', price: 8.75, cycle: 'monthly', category: 'communication', url: 'https://slack.com' },
                { name: 'Zoom', price: 15.99, cycle: 'monthly', category: 'communication', url: 'https://zoom.us' },
                { name: 'Google Workspace', price: 12.50, cycle: 'monthly', category: 'productivity', url: 'https://workspace.google.com' },
                { name: 'ChatGPT Plus', price: 20, cycle: 'monthly', category: 'productivity', url: 'https://chat.openai.com' }
            ]
        },
        {
            name: 'Minimal 精简版',
            icon: '✨',
            tools: [
                { name: 'Notion', price: 10, cycle: 'monthly', category: 'productivity', url: 'https://notion.so' },
                { name: 'GitHub Free', price: 0, cycle: 'monthly', category: 'development', url: 'https://github.com' },
                { name: 'ChatGPT Free', price: 0, cycle: 'monthly', category: 'productivity', url: 'https://chat.openai.com' }
            ]
        }
    ],

    init() {
        this.loadData();
        this.setupTabs();
        this.setupSearch();
        this.requestNotificationPermission();
        this.render();
    },

    // Data Management
    loadData() {
        const savedTools = localStorage.getItem('fst_tools');
        const savedSettings = localStorage.getItem('fst_settings');
        
        if (savedTools) {
            this.tools = JSON.parse(savedTools);
        }
        
        if (savedSettings) {
            this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
        }
    },

    saveData() {
        localStorage.setItem('fst_tools', JSON.stringify(this.tools));
        localStorage.setItem('fst_settings', JSON.stringify(this.settings));
    },

    // Notification
    requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            // Auto-enable if user settings say so
            if (this.settings.browserNotifications) {
                Notification.requestPermission();
            }
        }
    },

    checkReminders() {
        const reminderDays = this.settings.reminderDays;
        const today = new Date();
        let upcomingCount = 0;

        this.tools.forEach(tool => {
            const renewalDate = new Date(tool.renewalDate);
            const daysUntil = Math.ceil((renewalDate - today) / (1000 * 60 * 60 * 24));
            
            if (daysUntil > 0 && daysUntil <= reminderDays) {
                upcomingCount++;
                
                // Browser notification
                if (this.settings.browserNotifications && Notification.permission === 'granted') {
                    new Notification(`🔔 续费提醒: ${tool.name}`, {
                        body: `${tool.name} 将在 ${daysUntil} 天后续费 ($ ${tool.price}/${tool.cycle === 'yearly' ? '年' : '月'})`,
                        icon: '🔧'
                    });
                }
            }
        });

        return upcomingCount;
    },

    // Calculations
    calculateMonthlyTotal() {
        return this.tools.reduce((total, tool) => {
            if (tool.cycle === 'yearly') {
                return total + (tool.price / 12);
            }
            return total + tool.price;
        }, 0);
    },

    calculateYearlyTotal() {
        return this.tools.reduce((total, tool) => {
            if (tool.cycle === 'yearly') {
                return total + tool.price;
            }
            return total + (tool.price * 12);
        }, 0);
    },

    calculateSavingsPotential() {
        // Calculate savings if all monthly tools switched to yearly (assume 20% discount)
        const monthlyToolsTotal = this.tools
            .filter(t => t.cycle === 'monthly')
            .reduce((total, t) => total + (t.price * 12), 0);
        
        const yearlyIfYearly = this.tools
            .filter(t => t.cycle === 'yearly')
            .reduce((total, t) => total + t.price, 0);
        
        // Assuming 20% discount for yearly
        const potentialSavings = monthlyToolsTotal * 0.2;
        
        return potentialSavings;
    },

    // Rendering
    render() {
        this.renderToolsList();
        this.renderTemplates();
        this.renderDashboard();
        this.renderSettings();
    },

    renderDashboard() {
        const monthlyTotal = this.calculateMonthlyTotal();
        const yearlyTotal = this.calculateYearlyTotal();
        const savingsPotential = this.calculateSavingsPotential();
        const upcomingReminders = this.checkReminders();

        document.getElementById('monthlyTotal').textContent = `$${monthlyTotal.toFixed(2)}`;
        document.getElementById('yearlyTotal').textContent = `$${yearlyTotal.toFixed(2)}`;
        document.getElementById('savingsPotential').textContent = `$${savingsPotential.toFixed(2)}`;
        document.getElementById('upcomingRenewals').textContent = upcomingReminders;
    },

    renderToolsList() {
        const container = document.getElementById('toolsList');
        const searchTerm = document.getElementById('searchTools').value.toLowerCase();
        
        const filteredTools = this.tools.filter(tool => 
            tool.name.toLowerCase().includes(searchTerm)
        );

        if (filteredTools.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>还没有添加任何工具</p>
                    <button class="btn btn-primary" onclick="openModal()">+ 添加工具</button>
                </div>
            `;
            return;
        }

        container.innerHTML = filteredTools.map((tool, index) => {
            const categoryClass = `category-${tool.category}`;
            const renewalDate = new Date(tool.renewalDate);
            const today = new Date();
            const daysUntil = Math.ceil((renewalDate - today) / (1000 * 60 * 60 * 24));
            const needsReminder = daysUntil > 0 && daysUntil <= this.settings.reminderDays;

            return `
                <div class="tool-item">
                    <div class="tool-info">
                        <div class="tool-icon ${categoryClass}">${tool.name.charAt(0).toUpperCase()}</div>
                        <div class="tool-details">
                            <h3>${tool.name}${needsReminder ? '<span class="reminder-badge">需续费</span>' : ''}</h3>
                            <p>${this.getCategoryName(tool.category)} · ${this.formatDate(tool.renewalDate)}</p>
                        </div>
                    </div>
                    <div class="tool-price">
                        <div class="price">$${tool.price.toFixed(2)}</div>
                        <div class="cycle">/${tool.cycle === 'yearly' ? '年' : '月'}</div>
                    </div>
                    <div class="tool-actions">
                        <button class="edit-btn" onclick="App.editTool(${index})">编辑</button>
                        <button class="delete-btn" onclick="App.deleteTool(${index})">删除</button>
                    </div>
                </div>
            `;
        }).join('');
    },

    renderTemplates() {
        const container = document.getElementById('templatesGrid');
        
        container.innerHTML = this.templates.map(template => {
            const totalMonthly = template.tools.reduce((sum, t) => sum + t.price, 0);
            
            return `
                <div class="template-card" onclick="App.applyTemplate(${this.templates.indexOf(template)})">
                    <h3>${template.icon} ${template.name}</h3>
                    <div class="tools-count">${template.tools.length} 个工具</div>
                    <div class="total-price">$${totalMonthly.toFixed(2)}/月</div>
                </div>
            `;
        }).join('');
    },

    renderSettings() {
        document.getElementById('reminderDays').value = this.settings.reminderDays;
        document.getElementById('browserNotifications').checked = this.settings.browserNotifications;
        document.getElementById('emailNotification').value = this.settings.emailNotification || '';
    },

    // Actions
    addTool(toolData) {
        this.tools.push(toolData);
        this.saveData();
        this.render();
    },

    updateTool(index, toolData) {
        this.tools[index] = toolData;
        this.saveData();
        this.render();
    },

    deleteTool(index) {
        if (confirm('确定要删除这个工具吗？')) {
            this.tools.splice(index, 1);
            this.saveData();
            this.render();
        }
    },

    editTool(index) {
        const tool = this.tools[index];
        this.openModal(tool, index);
    },

    applyTemplate(templateIndex) {
        const template = this.templates[templateIndex];
        
        if (confirm(`添加 "${template.name}" 模板中的所有工具？`)) {
            const today = new Date();
            
            template.tools.forEach(toolTemplate => {
                const renewalDate = new Date(today);
                renewalDate.setMonth(renewalDate.getMonth() + 1);
                
                this.tools.push({
                    name: toolTemplate.name,
                    price: toolTemplate.price,
                    cycle: toolTemplate.cycle || 'monthly',
                    category: toolTemplate.category,
                    url: toolTemplate.url || '',
                    renewalDate: renewalDate.toISOString().split('T')[0]
                });
            });
            
            this.saveData();
            this.render();
            alert(`已添加 ${template.tools.length} 个工具！`);
        }
    },

    // Modal
    openModal(tool = null, index = null) {
        const modal = document.getElementById('toolModal');
        const form = document.getElementById('toolForm');
        const title = document.getElementById('modalTitle');
        
        if (tool) {
            title.textContent = '编辑工具';
            document.getElementById('toolName').value = tool.name;
            document.getElementById('toolPrice').value = tool.price;
            document.getElementById('toolBillingCycle').value = tool.cycle;
            document.getElementById('toolRenewalDate').value = tool.renewalDate;
            document.getElementById('toolCategory').value = tool.category;
            document.getElementById('toolUrl').value = tool.url || '';
            form.dataset.editIndex = index;
        } else {
            title.textContent = '添加工具';
            form.reset();
            form.dataset.editIndex = '';
            
            // Set default renewal date to 1 month from now
            const defaultDate = new Date();
            defaultDate.setMonth(defaultDate.getMonth() + 1);
            document.getElementById('toolRenewalDate').value = defaultDate.toISOString().split('T')[0];
        }
        
        modal.classList.remove('hidden');
    },

    closeModal() {
        document.getElementById('toolModal').classList.add('hidden');
    },

    saveTool(event) {
        event.preventDefault();
        
        const toolData = {
            name: document.getElementById('toolName').value,
            price: parseFloat(document.getElementById('toolPrice').value),
            cycle: document.getElementById('toolBillingCycle').value,
            renewalDate: document.getElementById('toolRenewalDate').value,
            category: document.getElementById('toolCategory').value,
            url: document.getElementById('toolUrl').value
        };
        
        const form = document.getElementById('toolForm');
        const editIndex = form.dataset.editIndex;
        
        if (editIndex !== '') {
            this.updateTool(parseInt(editIndex), toolData);
        } else {
            this.addTool(toolData);
        }
        
        this.closeModal();
    },

    // Settings
    saveSettings() {
        this.settings.reminderDays = parseInt(document.getElementById('reminderDays').value);
        this.settings.browserNotifications = document.getElementById('browserNotifications').checked;
        this.settings.emailNotification = document.getElementById('emailNotification').value;
        
        this.saveData();
        
        if (this.settings.browserNotifications) {
            Notification.requestPermission();
        }
        
        this.render();
        alert('设置已保存！');
    },

    // Data Export/Import
    exportData() {
        const data = {
            tools: this.tools,
            settings: this.settings,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `subscription-tracker-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    },

    importData() {
        document.getElementById('importFile').click();
    },

    handleImport(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.tools) {
                    this.tools = data.tools;
                }
                if (data.settings) {
                    this.settings = { ...this.settings, ...data.settings };
                }
                this.saveData();
                this.render();
                alert('数据导入成功！');
            } catch (error) {
                alert('导入失败：无效的文件格式');
            }
        };
        reader.readAsText(file);
    },

    clearAllData() {
        if (confirm('确定要清除所有数据吗？此操作不可恢复！')) {
            this.tools = [];
            this.settings = {
                reminderDays: 7,
                browserNotifications: false,
                emailNotification: ''
            };
            this.saveData();
            this.render();
        }
    },

    // Tabs
    setupTabs() {
        const tabs = document.querySelectorAll('.tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                document.querySelectorAll('.tab-content').forEach(content => {
                    content.classList.add('hidden');
                });
                
                const tabId = tab.dataset.tab;
                document.getElementById(`${tabId}-tab`).classList.remove('hidden');
            });
        });
    },

    // Search
    setupSearch() {
        document.getElementById('searchTools').addEventListener('input', () => {
            this.renderToolsList();
        });

        // Also save settings on change
        ['reminderDays', 'browserNotifications', 'emailNotification'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('change', () => this.saveSettings());
            }
        });
    },

    // Helpers
    getCategoryName(category) {
        const names = {
            design: '设计',
            productivity: '效率',
            communication: '沟通',
            development: '开发',
            marketing: '营销',
            other: '其他'
        };
        return names[category] || category;
    },

    formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' });
    }
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => App.init());

// Global functions for inline handlers
window.openModal = (tool, index) => App.openModal(tool, index);
window.closeModal = () => App.closeModal();
window.saveTool = (event) => App.saveTool(event);
window.App = App;
