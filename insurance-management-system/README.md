# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

app password
https://myaccount.google.com/apppasswords



xawhdzqayfnnjwud


Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.



# Insurance Management System - Design & Implementation Guide

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

A comprehensive insurance management system for managing employee, vehicle, building, and property insurance policies.

---

## 📋 Table of Contents

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Target Users & Roles](#target-users--roles)
- [Core Modules](#core-modules)
- [Workflows](#workflows)
- [Implementation Roadmap](#implementation-roadmap)
- [Security & Compliance](#security--compliance)
- [Budget Estimates](#budget-estimates)
- [Getting Started](#getting-started)

---

## 🎯 Overview

This Insurance Management System is designed to streamline and automate insurance policy management across multiple categories including employee benefits, vehicle fleet, and property insurance. The system provides a centralized platform for policy enrollment, claims processing, renewal tracking, and comprehensive reporting.

### Business Goals
- Reduce manual paperwork and administrative overhead
- Improve policy tracking and renewal management
- Streamline claims processing workflow
- Provide self-service portal for employees
- Generate comprehensive analytics and reports
- Ensure compliance with insurance regulations

---

## 🏗 System Architecture

### Three-Tier Architecture

#### 1. Presentation Layer
- *Web Portal*: Responsive web application for desktop users
- *Mobile Apps*: Native iOS and Android applications
- *Admin Dashboard*: Advanced management interface with analytics

#### 2. Business Logic Layer
- Policy management engine
- Claims processing workflow
- Premium calculation algorithms
- Renewal automation system
- Document management
- Notification service
- Reporting and analytics engine

#### 3. Data Layer
- *Primary Database*: PostgreSQL/MySQL for transactional data
- *Document Storage*: Cloud storage (AWS S3/Azure Blob) for policy documents
- *Cache Layer*: Redis for performance optimization
- *Backup Systems*: Automated daily backups with disaster recovery

### Integration Points
- Payment Gateways (Stripe, PayPal, bank integrations)
- Insurance Provider APIs
- Email/SMS notification services (SendGrid, Twilio)
- HR Management Systems (Workday, BambooHR)
- Accounting Software (QuickBooks, SAP)
- Calendar systems for renewal reminders

---

## ✨ Key Features

### Employee Insurance Management

#### Health Insurance
- Individual and family coverage plans
- Dependent management and tracking
- Network hospital directory
- Online claim submission portal
- Pre-authorization requests
- Claim status tracking
- Coverage limit monitoring
- Health card generation

#### Life Insurance
- Term and whole life policies
- Beneficiary management
- Nomination updates
- Coverage calculator
- Policy document vault
- Premium payment tracking

#### Disability Insurance
- Short-term and long-term disability coverage
- Claim filing system
- Medical documentation upload
- Benefit calculation

### Vehicle Insurance Management

- *Fleet Dashboard*: Complete overview of all insured vehicles
- *Vehicle Registration*: VIN tracking, registration renewal alerts
- *Coverage Management*: Comprehensive and third-party liability options
- *Accident Reporting*: Incident documentation with photo upload
- *Driver Assignment*: Track which employee is assigned to each vehicle
- *Maintenance Integration*: Link insurance with vehicle service records
- *Claims Processing*: Streamlined accident claim workflow
- *Premium Tracking*: Monitor costs per vehicle

### Building & Property Insurance

- *Asset Inventory*: Complete property and equipment tracking
- *Property Valuation*: Regular valuation updates and depreciation tracking
- *Risk Assessment*: Identify and document potential risks
- *Coverage Management*: Fire, theft, natural disaster, liability coverage
- *Incident Reporting*: Document property damage or loss
- *Inspection Scheduling*: Track required property inspections
- *Zone Mapping*: Geographic coverage visualization
- *Vendor Management*: Coordinate with repair and maintenance vendors

### Universal Features

- ✅ *Automated Renewals*: Schedule and process policy renewals automatically
- ✅ *Multi-Currency Support*: Handle policies in different currencies
- ✅ *Document Management*: Scan, upload, and organize policy documents
- ✅ *Approval Workflows*: Configurable multi-level approval processes
- ✅ *Premium Comparison*: Compare quotes from multiple providers
- ✅ *Analytics Dashboard*: Real-time insights and trends
- ✅ *Audit Trail*: Complete history of all system changes
- ✅ *Role-Based Access*: Granular permission controls
- ✅ *Mobile Notifications*: Push notifications for important updates
- ✅ *Bulk Operations*: Process multiple policies simultaneously
- ✅ *Custom Reports*: Generate tailored reports on demand
- ✅ *API Access*: RESTful API for third-party integrations

---

## 💻 Technology Stack

### Frontend

- Framework: React.js 18+ or Angular 15+
- Mobile: React Native or Flutter
- Styling: Tailwind CSS
- State Management: Redux or Zustand
- UI Components: Material-UI or Ant Design


### Backend

- Runtime: Node.js 18+ with Express.js
- Alternative: Python Django or Java Spring Boot
- API: RESTful API or GraphQL
- Architecture: Microservices
- Authentication: JWT with OAuth 2.0


### Database

- Primary: PostgreSQL 14+ (relational data)
- Document Store: MongoDB (flexible schemas)
- Cache: Redis (session and query caching)
- Search: Elasticsearch (full-text search)


### Infrastructure & DevOps

- Cloud Provider: AWS, Azure, or Google Cloud Platform
- Containerization: Docker
- Orchestration: Kubernetes
- CI/CD: GitHub Actions, Jenkins, or GitLab CI
- Monitoring: Prometheus + Grafana
- Logging: ELK Stack (Elasticsearch, Logstash, Kibana)


### Third-Party Services

- Payment: Stripe, PayPal
- Email: SendGrid, AWS SES
- SMS: Twilio
- File Storage: AWS S3, Azure Blob Storage
- CDN: CloudFlare


---

## 👥 Target Users & Roles

### 1. System Administrator
*Access Level*: Full system access

*Responsibilities*:
- System configuration and maintenance
- User management and role assignment
- Integration setup and management
- Security settings and audit log review
- Database backup and recovery
- System updates and patches

### 2. HR Manager
*Access Level*: Employee insurance and policy management

*Responsibilities*:
- Enroll new employees in insurance plans
- Update employee coverage based on life events
- Process coverage changes and terminations
- Generate employee insurance reports
- Manage dependent additions/removals
- Coordinate with insurance providers
- Track renewal deadlines
- Monitor budget and costs

### 3. Finance Team
*Access Level*: Payment processing and financial reporting

*Responsibilities*:
- Process premium payments
- Manage invoices from insurance providers
- Budget allocation and tracking
- Financial reporting and analysis
- Vendor payment coordination
- Cost optimization analysis
- Reconciliation with accounting systems

### 4. Facility Manager
*Access Level*: Property and building insurance

*Responsibilities*:
- Manage property insurance policies
- Track asset inventory and valuations
- Report and document incidents
- Coordinate property inspections
- Manage vendor relationships
- Update property coverage as needed
- Monitor maintenance schedules

### 5. Fleet Manager
*Access Level*: Vehicle insurance management

*Responsibilities*:
- Manage vehicle insurance policies
- Track vehicle registrations and renewals
- Process accident reports and claims
- Assign drivers to vehicles
- Coordinate with repair shops
- Monitor vehicle maintenance
- Update vehicle information

### 6. Employees (End Users)
*Access Level*: Personal policy view and claims

*Capabilities*:
- View personal insurance policies
- Download policy documents
- Submit claims with documentation
- Track claim status
- Update beneficiary information
- Add/remove dependents
- View claim history
- Receive policy notifications

### 7. Insurance Provider Portal (External)
*Access Level*: Limited partner access

*Capabilities*:
- Update policy status
- Process and approve claims
- Submit policy documents
- Communicate with internal teams
- Access relevant policy information

---

## 📦 Core Modules

### 1. Policy Management Module
- Policy creation and enrollment
- Coverage details and limits
- Premium calculation
- Policy document storage
- Renewal scheduling
- Policy termination

### 2. Claims Processing Module
- Claim submission portal
- Document upload and verification
- Approval workflow engine
- Status tracking
- Payment processing
- Claim history

### 3. User Management Module
- User registration and authentication
- Role and permission management
- Profile management
- Access control
- Activity logging

### 4. Document Management Module
- Document upload and storage
- Version control
- Document categorization
- OCR for scanned documents
- Secure sharing
- Retention policy management

### 5. Notification Module
- Email notifications
- SMS alerts
- Push notifications
- In-app notifications
- Notification preferences
- Scheduled reminders

### 6. Reporting & Analytics Module
- Pre-built report templates
- Custom report builder
- Data visualization dashboards
- Export functionality (PDF, Excel, CSV)
- Scheduled reports
- Predictive analytics

### 7. Payment Module
- Premium payment processing
- Payment gateway integration
- Invoice generation
- Payment history
- Refund processing
- Payment reminders

---

## 🔄 Workflows

### Policy Enrollment Workflow


1. HR initiates enrollment for new employee/asset
   ↓
2. Employee/Manager selects coverage options via portal
   ↓
3. System calculates premium based on coverage selected
   ↓
4. Request sent to Finance for budget approval
   ↓
5. Finance approves and processes payment
   ↓
6. System sends policy data to insurance provider API
   ↓
7. Provider confirms policy activation
   ↓
8. Policy certificate generated and stored
   ↓
9. Notification sent to all stakeholders
   ↓
10. Policy goes active on specified date


### Claims Processing Workflow


1. Employee/Manager submits claim with supporting documents
   ↓
2. System validates claim against active policy coverage
   ↓
3. Automated checks for completeness and eligibility
   ↓
4. HR/Department Manager reviews and approves internally
   ↓
5. Claim forwarded to insurance provider via API
   ↓
6. Provider reviews and processes claim
   ↓
7. Provider updates claim status (Approved/Rejected/Pending)
   ↓
8. If approved, reimbursement processed
   ↓
9. Employee receives notification with outcome
   ↓
10. Claim recorded in history for future reference


### Renewal Reminder Workflow


1. System identifies policies expiring in next 60/30/15 days
   ↓
2. Automated email/SMS sent to responsible manager
   ↓
3. Manager reviews current coverage and needs
   ↓
4. Manager requests quotes from providers (if needed)
   ↓
5. Finance reviews and approves budget allocation
   ↓
6. Manager selects renewal option
   ↓
7. System processes renewal payment
   ↓
8. Updated policy information synced
   ↓
9. New policy certificate generated
   ↓
10. Notifications sent confirming renewal


### Incident Reporting Workflow (Vehicle/Property)


1. Employee/Manager reports incident via mobile app or portal
   ↓
2. Incident details captured (date, time, location, description)
   ↓
3. Photos and evidence documents uploaded
   ↓
4. System automatically identifies relevant policy
   ↓
5. Manager reviews and verifies incident details
   ↓
6. Claim created and linked to incident
   ↓
7. Insurance provider notified
   ↓
8. Follow standard claims processing workflow


---

## 🗓 Implementation Roadmap

### Phase 1: Foundation (Months 1-3)

*Objectives*: Establish core infrastructure and basic functionality

*Deliverables*:
- Requirements gathering and documentation
- System architecture design
- Database schema design and setup
- User authentication and authorization
- Basic policy management module
- Simple employee portal
- Admin dashboard foundation

*Team Required*: 2 Backend Devs, 1 Frontend Dev, 1 UI/UX Designer, 1 Project Manager

### Phase 2: Core Features (Months 4-6)

*Objectives*: Implement primary business functionality

*Deliverables*:
- Complete claims processing system
- Document management module
- Payment gateway integration
- Email/SMS notification system
- Mobile app (iOS and Android)
- Approval workflow engine
- Basic reporting functionality

*Team Required*: 3 Backend Devs, 2 Frontend Devs, 2 Mobile Devs, 1 QA Engineer

### Phase 3: Advanced Features (Months 7-9)

*Objectives*: Add sophisticated features and integrations

*Deliverables*:
- Analytics and reporting dashboard
- Integration with HR/Accounting systems
- Automated renewal system
- Advanced search and filtering
- Multi-language support
- Bulk upload and operations
- API documentation and external access
- Vehicle and property specific modules

*Team Required*: 2 Backend Devs, 2 Frontend Devs, 1 DevOps, 1 QA Engineer

### Phase 4: Optimization & Launch (Months 10-12)

*Objectives*: Polish, optimize, and deploy

*Deliverables*:
- Performance optimization and load testing
- Security audit and penetration testing
- AI-powered recommendations
- Predictive analytics for renewals
- User training and documentation
- Production deployment
- Monitoring and alerting setup
- Post-launch support plan

*Team Required*: Full team + Security Consultant

---

## 🔒 Security & Compliance

### Security Measures

#### Data Encryption
- *In Transit*: TLS 1.3 for all communications
- *At Rest*: AES-256 encryption for all stored data
- *Database*: Encrypted database fields for sensitive data (SSN, bank details)

#### Authentication & Authorization
- Multi-factor authentication (MFA) for all users
- Role-based access control (RBAC)
- Single Sign-On (SSO) support
- Session management with automatic timeout
- Password policies (complexity, rotation)

#### Application Security
- Input validation and sanitization
- SQL injection prevention
- Cross-Site Scripting (XSS) protection
- Cross-Site Request Forgery (CSRF) tokens
- API rate limiting
- Regular security patches and updates

#### Infrastructure Security
- Firewall configuration
- Network segmentation
- DDoS protection
- Intrusion detection system (IDS)
- Regular vulnerability scanning
- Penetration testing (quarterly)

#### Audit & Monitoring
- Complete audit trail of all actions
- Real-time monitoring and alerting
- Log aggregation and analysis
- Suspicious activity detection
- Regular security reviews

### Compliance Standards

- *GDPR*: General Data Protection Regulation (EU)
- *HIPAA*: Health Insurance Portability and Accountability Act (if handling health data)
- *SOC 2*: Service Organization Control 2 certification
- *ISO 27001*: Information security management
- *PCI DSS*: Payment Card Industry Data Security Standard (for payment processing)

### Data Privacy
- Privacy by design principles
- Data minimization
- Right to access personal data
- Right to be forgotten
- Data portability
- Consent management
- Privacy policy and terms of service

### Backup & Recovery
- Automated daily backups
- Off-site backup storage
- Point-in-time recovery
- Disaster recovery plan (RTO: 4 hours, RPO: 1 hour)
- Regular backup testing
- Business continuity plan

---

## 💰 Budget Estimates

### Small Business (50-200 Employees)
*Budget Range*: $50,000 - $100,000

*Includes*:
- Cloud-based SaaS solution
- Basic features and modules
- Standard integrations
- Mobile apps (basic)
- Email support
- 1-year maintenance

*Timeline*: 3-6 months

### Mid-Market (200-1000 Employees)
*Budget Range*: $100,000 - $300,000

*Includes*:
- Full-featured system
- Custom integrations
- Advanced analytics
- Native mobile apps
- Priority support
- Training and documentation
- 2-year maintenance

*Timeline*: 6-9 months

### Enterprise (1000+ Employees)
*Budget Range*: $300,000 - $1,000,000+

*Includes*:
- Fully customized solution
- High availability architecture
- Advanced security features
- Multiple integrations
- AI/ML capabilities
- Dedicated support team
- On-premise option
- Multi-region deployment
- 3-year maintenance

*Timeline*: 9-18 months

### Ongoing Costs (Annual)
- Cloud hosting: $5,000 - $50,000
- Third-party services: $2,000 - $20,000
- Maintenance & support: 15-20% of development cost
- License renewals: $3,000 - $30,000
- Security audits: $10,000 - $50,000

---

## 🚀 Getting Started

### Prerequisites

bash
# Required software
- Node.js 18+ or Python 3.10+
- PostgreSQL 14+
- Redis 6+
- Docker & Docker Compose
- Git


### Installation (Example for Node.js/React stack)

bash
# Clone repository
git clone https://github.com/yourorg/insurance-management-system.git
cd insurance-management-system

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration

# Setup database
npm run db:migrate
npm run db:seed

# Start development servers
npm run dev


### Configuration

yaml
# config/default.yml
database:
  host: localhost
  port: 5432
  name: insurance_db
  
redis:
  host: localhost
  port: 6379
  
jwt:
  secret: your-secret-key
  expiresIn: 24h
  
email:
  provider: sendgrid
  apiKey: your-api-key
  from: noreply@yourcompany.com


### Running Tests

bash
# Run unit tests
npm run test

# Run integration tests
npm run test:integration

# Run e2e tests
npm run test:e2e

# Generate coverage report
npm run test:coverage


### Deployment

bash
# Build for production
npm run build

# Run with Docker
docker-compose up -d

# Deploy to cloud (example with AWS)
npm run deploy:production


---

## 📊 Key Success Factors

✅ *User Experience*: Intuitive interface requiring minimal training
✅ *Scalability*: Architecture that grows with your business
✅ *Security*: Enterprise-grade security measures and compliance
✅ *Integration*: Seamless connection with existing systems
✅ *Mobile-First*: Accessible anywhere, anytime
✅ *Analytics*: Comprehensive insights for better decision-making
✅ *Automation*: Reduce manual work with intelligent workflows
✅ *Reliability*: 99.9% uptime with robust backup and recovery

---

## 📞 Support & Contact

- *Documentation*: [docs.yourcompany.com](https://docs.yourcompany.com)
- *Email Support*: support@yourcompany.com
- *Phone*: +1-XXX-XXX-XXXX
- *Issue Tracker*: [github.com/yourorg/insurance-management-system/issues](https://github.com/yourorg/insurance-management-system/issues)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guidelines](CONTRIBUTING.md) before submitting pull requests.

---

*Last Updated*: November 2025
*Version*: 1.0.0






my codes
///// admin/user.vue
<template>
  <div class="users-management">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-text">
          <h1>User Management</h1>
          <p>Manage system users, roles, and permissions</p>
        </div>
        <div class="header-actions">
          <div class="search-box">
            <input 
              type="text" 
              placeholder="Search users..." 
              v-model="searchQuery"
              class="search-input"
            >
            <button class="search-btn">
              <span class="search-icon">🔍</span>
            </button>
          </div>
          <div class="action-buttons-group">
            <button class="btn-view-all" @click="viewAllUsers">
              <span class="btn-icon">👁️</span>
              View All Users
            </button>
            <button class="btn-primary" @click="openAddUserModal">
              <span class="btn-icon">➕</span>
              Add New User
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Success/Error Messages -->
    <div v-if="successMessage" class="message success-message">
      {{ successMessage }}
      <button class="close-btn" @click="successMessage = ''">×</button>
    </div>
    <div v-if="errorMessage" class="message error-message">
      {{ errorMessage }}
      <button class="close-btn" @click="errorMessage = ''">×</button>
    </div>

    <!-- Stats Overview -->
    <div class="stats-overview">
      <div class="stat-card">
        <div class="stat-icon total">👥</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.totalUsers || 0 }}</div>
          <div class="stat-label">Total Users</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon active">✅</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.activeUsers || 0 }}</div>
          <div class="stat-label">Active Users</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon admin">👑</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.adminUsers || 0 }}</div>
          <div class="stat-label">Administrators</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon inactive">⏸️</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.inactiveUsers || 0 }}</div>
          <div class="stat-label">Inactive Users</div>
        </div>
      </div>
    </div>

    <!-- Users Table -->
    <div class="users-table-container">
      <div class="table-header">
        <h3>All Users</h3>
        <div class="table-actions">
          <button class="btn-export" @click="exportUsers" :disabled="exportLoading">
            <span class="btn-icon">📤</span>
            {{ exportLoading ? 'Exporting...' : 'Export' }}
          </button>
          <button class="btn-refresh" @click="loadUsers" :disabled="loading">
            <span class="btn-icon">🔄</span>
            {{ loading ? 'Refreshing...' : 'Refresh' }}
          </button>
        </div>
      </div>

      <div class="table-wrapper">
        <table class="users-table">
          <thead>
            <tr>
              <th class="user-info">User Info</th>
              <th class="role">Role</th>
              <th class="status">Status</th>
              <th class="last-active">Last Active</th>
              <th class="actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in filteredUsers" :key="user._id">
              <td class="user-info">
                <div class="user-avatar">
                  <span class="avatar-text">{{ getUserInitials(user.fullName) }}</span>
                </div>
                <div class="user-details">
                  <div class="user-name">{{ user.fullName }}</div>
                  <div class="user-email">{{ user.email }}</div>
                  <div v-if="user.department" class="user-department">{{ user.department }}</div>
                </div>
              </td>
              <td class="role">
                <span class="role-badge" :class="user.role.toLowerCase()">
                  {{ user.role }}
                </span>
              </td>
              <td class="status">
                <div class="status-container">
                  <span class="status-badge" :class="user.isActive ? 'active' : 'inactive'">
                    <span class="status-dot" :class="user.isActive ? 'active' : 'inactive'"></span>
                    {{ user.isActive ? 'active' : 'inactive' }}
                  </span>
                </div>
              </td>
              <td class="last-active">
                <span class="last-active-text">{{ formatLastActive(user.lastLogin) }}</span>
              </td>
              <td class="actions">
                <div class="action-buttons">
                  <button class="btn-action edit" @click="editUser(user)" title="Edit User">
                    <span class="action-icon">✏️</span>
                  </button>
                  <button 
                    class="btn-action" 
                    :class="user.isActive ? 'deactivate' : 'activate'" 
                    @click="toggleUserStatus(user)"
                    :title="user.isActive ? 'Deactivate User' : 'Activate User'"
                  >
                    <span class="action-icon">
                      {{ user.isActive ? '⏸️' : '▶️' }}
                    </span>
                  </button>
                  <button class="btn-action delete" @click="confirmDeleteUser(user)" title="Delete User">
                    <span class="action-icon">🗑️</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        
        <div v-if="filteredUsers.length === 0 && !loading" class="empty-state">
          <div class="empty-icon">👥</div>
          <h3>No users found</h3>
          <p>Try adjusting your search or add a new user</p>
          <button class="btn-primary" @click="openAddUserModal">
            <span class="btn-icon">➕</span>
            Add New User
          </button>
        </div>

        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    </div>

    <!-- Add/Edit User Modal -->
    <div v-if="showUserModal" class="modal-overlay" @click="closeUserModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ isEditing ? 'Edit User' : 'Add New User' }}</h2>
          <button class="modal-close" @click="closeUserModal">×</button>
        </div>
        <div class="modal-body">
          <form class="user-form" @submit.prevent="saveUser">
            <div class="form-row">
              <div class="form-group">
                <label for="fullName">Full Name *</label>
                <input
                  id="fullName"
                  v-model="userForm.fullName"
                  type="text"
                  placeholder="Enter full name"
                  required
                >
              </div>
              <div class="form-group">
                <label for="email">Email Address *</label>
                <input
                  id="email"
                  v-model="userForm.email"
                  type="email"
                  placeholder="Enter email address"
                  required
                >
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="role">User Role *</label>
                <select id="role" v-model="userForm.role" required>
                  <option value="">Select Role</option>
                  <option value="admin">Administrator</option>
                  <option value="hr">HR Manager</option>
                  <option value="finance">Finance Manager</option>
                  <option value="faculity">Faculity Manager</option>
                  <option value="employee">Employee</option>
                  <option value="provider">Insurance Provider</option>
                  <option value="fleet">Fleet Manager</option>
                </select>
              </div>
              <div class="form-group">
                <label for="isActive">Status *</label>
                <select id="isActive" v-model="userForm.isActive" required>
                  <option :value="true">Active</option>
                  <option :value="false">Inactive</option>
                </select>
              </div>
            </div>

            <div class="form-group full-width">
              <label for="department">Department</label>
              <input
                id="department"
                v-model="userForm.department"
                type="text"
                placeholder="Enter department"
              >
            </div>

            <div v-if="!isEditing" class="form-group full-width">
              <label for="password">Initial Password *</label>
              <input
                id="password"
                v-model="userForm.password"
                type="password"
                placeholder="Set initial password"
                required
                minlength="6"
              >
              <div class="password-hint">Must be at least 6 characters</div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeUserModal" :disabled="modalLoading">
            Cancel
          </button>
          <button class="btn-primary" @click="saveUser" :disabled="modalLoading">
            <span v-if="modalLoading" class="btn-spinner"></span>
            {{ modalLoading ? 'Saving...' : (isEditing ? 'Update User' : 'Create User') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="closeDeleteModal">
      <div class="modal-content delete-modal" @click.stop>
        <div class="modal-header">
          <div class="modal-icon">⚠️</div>
          <div class="modal-title">
            <h3>Delete User</h3>
            <p>Are you sure you want to delete <strong>{{ userToDelete?.fullName }}</strong>?</p>
            <p class="warning-text">This action cannot be undone.</p>
          </div>
          <button class="modal-close" @click="closeDeleteModal">×</button>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="closeDeleteModal" :disabled="modalLoading">
            Cancel
          </button>
          <button class="btn-danger" @click="deleteUser" :disabled="modalLoading">
            <span v-if="modalLoading" class="btn-spinner"></span>
            {{ modalLoading ? 'Deleting...' : 'Delete User' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: 'admin',
  middleware: 'auth'
})

// Reactive data
const searchQuery = ref('')
const showUserModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const userToDelete = ref(null)
const loading = ref(false)
const modalLoading = ref(false)
const exportLoading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

// Stats and users data
const stats = ref({
  totalUsers: 0,
  activeUsers: 0,
  adminUsers: 0,
  inactiveUsers: 0
})

const users = ref([])

// User form data
const userForm = ref({
  _id: null,
  fullName: '',
  email: '',
  role: '',
  isActive: true,
  department: '',
  password: ''
})

// API configuration
const config = useRuntimeConfig()
const API_BASE_URL = config.public.apiBase || 'http://localhost:5000/api'

// Message handlers
const showSuccess = (message) => {
  successMessage.value = message
  errorMessage.value = ''
  setTimeout(() => { successMessage.value = '' }, 5000)
}

const showError = (message) => {
  errorMessage.value = message
  successMessage.value = ''
  setTimeout(() => { errorMessage.value = '' }, 5000)
}

// Computed properties
const filteredUsers = computed(() => {
  if (!searchQuery.value) return users.value
  const query = searchQuery.value.toLowerCase()
  return users.value.filter(user => 
    user.fullName?.toLowerCase().includes(query) ||
    user.email?.toLowerCase().includes(query) ||
    user.role?.toLowerCase().includes(query) ||
    user.department?.toLowerCase().includes(query)
  )
})

// Utility functions
const getUserInitials = (name) => {
  if (!name) return '??'
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const formatLastActive = (dateString) => {
  if (!dateString) return 'Never'
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString()
}

// API functions
const getToken = () => {
  return localStorage.getItem('neemaInsuranceToken')
}

const loadUsers = async () => {
  loading.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/users`, {
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })

    if (response.success) {
      users.value = response.users
      await loadStats()
    } else {
      showError(response.message || 'Failed to load users')
    }
  } catch (error) {
    console.error('Error loading users:', error)
    showError('Failed to load users. Please check your connection.')
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/dashboard/stats`, {
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })

    if (response.success) {
      stats.value = response.stats
    }
  } catch (error) {
    console.error('Error loading stats:', error)
  }
}

const createUser = async (userData) => {
  modalLoading.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/users`, {
      method: 'POST',
      body: userData,
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })

    if (response.success) {
      showSuccess('User created successfully!')
      await loadUsers()
      closeUserModal()
    } else {
      showError(response.message || 'Failed to create user')
    }
  } catch (error) {
    console.error('Error creating user:', error)
    showError(error.data?.message || 'Failed to create user')
  } finally {
    modalLoading.value = false
  }
}

const updateUser = async (userId, userData) => {
  modalLoading.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'PUT',
      body: userData,
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })

    if (response.success) {
      showSuccess('User updated successfully!')
      await loadUsers()
      closeUserModal()
    } else {
      showError(response.message || 'Failed to update user')
    }
  } catch (error) {
    console.error('Error updating user:', error)
    showError(error.data?.message || 'Failed to update user')
  } finally {
    modalLoading.value = false
  }
}

const deleteUserApi = async (userId) => {
  modalLoading.value = true
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })

    if (response.success) {
      showSuccess('User deleted successfully!')
      await loadUsers()
      closeDeleteModal()
    } else {
      showError(response.message || 'Failed to delete user')
    }
  } catch (error) {
    console.error('Error deleting user:', error)
    showError(error.data?.message || 'Failed to delete user')
  } finally {
    modalLoading.value = false
  }
}

const toggleUserStatusApi = async (userId) => {
  try {
    const response = await $fetch(`${API_BASE_URL}/admin/users/${userId}/toggle-status`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    })

    if (response.success) {
      showSuccess(`User ${response.user.isActive ? 'activated' : 'deactivated'} successfully!`)
      await loadUsers()
    } else {
      showError(response.message || 'Failed to update user status')
    }
  } catch (error) {
    console.error('Error toggling user status:', error)
    showError(error.data?.message || 'Failed to update user status')
  }
}

// UI functions
const viewAllUsers = () => {
  searchQuery.value = ''
  successMessage.value = ''
  errorMessage.value = ''
}

const openAddUserModal = () => {
  isEditing.value = false
  userForm.value = {
    _id: null,
    fullName: '',
    email: '',
    role: '',
    isActive: true,
    department: '',
    password: ''
  }
  showUserModal.value = true
}

const editUser = (user) => {
  isEditing.value = true
  userForm.value = { 
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    department: user.department || '',
    password: ''
  }
  showUserModal.value = true
}

const saveUser = () => {
  if (isEditing.value) {
    const { password, ...updateData } = userForm.value
    updateUser(userForm.value._id, updateData)
  } else {
    createUser(userForm.value)
  }
}

const confirmDeleteUser = (user) => {
  userToDelete.value = user
  showDeleteModal.value = true
}

const deleteUser = () => {
  if (userToDelete.value) {
    deleteUserApi(userToDelete.value._id)
  }
}

const toggleUserStatus = (user) => {
  toggleUserStatusApi(user._id)
}

const closeUserModal = () => {
  showUserModal.value = false
  modalLoading.value = false
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  userToDelete.value = null
  modalLoading.value = false
}

const exportUsers = async () => {
  exportLoading.value = true
  try {
    // Create CSV content
    const headers = ['Full Name', 'Email', 'Role', 'Status', 'Department', 'Last Active']
    const csvContent = [
      headers.join(','),
      ...users.value.map(user => 
        [
          user.fullName,
          user.email,
          user.role,
          user.isActive ? 'active' : 'inactive',
          user.department || '',
          formatLastActive(user.lastLogin)
        ].map(field => `"${field}"`).join(',')
      )
    ].join('\n')
    
    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `users_export_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    showSuccess('Users exported successfully! CSV file downloaded.')
  } catch (error) {
    console.error('Error exporting users:', error)
    showError('Error exporting users data')
  } finally {
    exportLoading.value = false
  }
}

// Lifecycle
onMounted(() => {
  loadUsers()
})
</script>
///////////////////////
<style scoped>
.users-management {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  padding: 0;
}

/* Page Header */
.page-header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 2rem 2rem 1.5rem;
  border-bottom: 1px solid rgba(226, 232, 240, 0.8);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  max-width: 100%;
  gap: 2rem;
}

.header-text h1 {
  color: #1a202c;
  font-size: 2.2rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
  background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-text p {
  color: #718096;
  font-size: 1.1rem;
  margin: 0;
  font-weight: 500;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

/* IYI NI STYLING YA ACTION BUTTONS GROUP - SHYA */
.action-buttons-group {
  display: flex;
  align-items: center;
  gap: 1rem;
}

/* IYI NI STYLING YA VIEW ALL BUTTON - SHYA */
.btn-view-all {
  background: linear-gradient(135deg, #48bb78, #38a169);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  box-shadow: 0 4px 12px rgba(72, 187, 120, 0.3);
}

.btn-view-all:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(72, 187, 120, 0.4);
  background: linear-gradient(135deg, #38a169, #2f855a);
}

.btn-view-all:active {
  transform: translateY(0);
}

/* IYI NI STYLING YA SUCCESS MESSAGE - SHYA */
.success-message {
  background: linear-gradient(135deg, #48bb78, #38a169);
  color: white;
  padding: 1rem 2rem;
  margin: 0 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(72, 187, 120, 0.3);
  animation: slideDown 0.5s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.success-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.success-icon {
  font-size: 1.5rem;
}

.success-text {
  flex: 1;
  font-weight: 600;
}

.success-close {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s ease;
}

.success-close:hover {
  background: rgba(255, 255, 255, 0.3);
}

.search-box {
  display: flex;
  align-items: center;
  background: #f7fafc;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  padding: 0.5rem 1rem;
  transition: all 0.3s ease;
}

.search-box:focus-within {
  border-color: #4299e1;
  background: white;
  box-shadow: 0 0 0 3px rgba(66, 153, 225, 0.1);
}

.search-input {
  background: transparent;
  border: none;
  color: #4a5568;
  font-size: 0.9rem;
  width: 250px;
  outline: none;
}

.search-input::placeholder {
  color: #a0aec0;
}

.search-btn {
  background: transparent;
  border: none;
  color: #718096;
  cursor: pointer;
  padding: 0.25rem;
  transition: color 0.3s ease;
}

.search-btn:hover {
  color: #4299e1;
}

.btn-primary {
  background: linear-gradient(135deg, #4299e1, #3182ce);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  box-shadow: 0 4px 12px rgba(66, 153, 225, 0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(66, 153, 225, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-icon {
  font-size: 1.1rem;
}

/* Stats Overview */
.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  padding: 2rem;
}

.stat-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 1.5rem;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.3s ease;
  border: 1px solid rgba(226, 232, 240, 0.8);
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
}

.stat-icon.total { background: #ebf8ff; color: #3182ce; }
.stat-icon.active { background: #f0fff4; color: #38a169; }
.stat-icon.admin { background: #faf5ff; color: #805ad5; }
.stat-icon.inactive { background: #fff5f5; color: #e53e3e; }

.stat-number {
  font-size: 2rem;
  font-weight: 800;
  color: #1a202c;
  line-height: 1;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: #718096;
  font-weight: 600;
  font-size: 0.9rem;
}

/* Users Table */
.users-table-container {
  padding: 0 2rem 2rem;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.table-header h3 {
  color: #2d3748;
  font-size: 1.4rem;
  font-weight: 700;
  margin: 0;
}

.table-actions {
  display: flex;
  gap: 1rem;
}

.btn-export, .btn-refresh {
  background: rgba(255, 255, 255, 0.95);
  color: #4a5568;
  border: 2px solid rgba(226, 232, 240, 0.8);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  backdrop-filter: blur(10px);
}

.btn-export:hover, .btn-refresh:hover {
  background: white;
  border-color: #cbd5e0;
  transform: translateY(-1px);
}

.btn-export:disabled, .btn-refresh:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.table-wrapper {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  border: 1px solid rgba(226, 232, 240, 0.8);
}

.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table th {
  background: rgba(247, 250, 252, 0.8);
  color: #4a5568;
  font-weight: 700;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 1rem 1.5rem;
  text-align: left;
  border-bottom: 1px solid rgba(226, 232, 240, 0.8);
}

.users-table td {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid rgba(247, 250, 252, 0.8);
  transition: background 0.3s ease;
}

.users-table tr:hover td {
  background: rgba(247, 250, 252, 0.8);
}

.users-table tr:last-child td {
  border-bottom: none;
}

/* User Info Column */
.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-avatar {
  width: 45px;
  height: 45px;
  background: linear-gradient(135deg, #4299e1, #3182ce);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: white;
  font-size: 0.9rem;
  flex-shrink: 0;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.user-name {
  color: #1a202c;
  font-weight: 700;
  font-size: 0.95rem;
}

.user-email {
  color: #718096;
  font-size: 0.85rem;
}

/* Role Badge */
.role-badge {
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.role-badge.admin { background: #faf5ff; color: #805ad5; }
.role-badge.hrmanager { background: #ebf8ff; color: #3182ce; }
.role-badge.financemanager { background: #f0fff4; color: #38a169; }
.role-badge.faculitymanager { background: #fffaf0; color: #dd6b20; }
.role-badge.employee { background: #f7fafc; color: #718096; }
.role-badge.provider { background: #faf5ff; color: #9f7aea; }

/* Status Badge */
.status-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-badge.active {
  background: #f0fff4;
  color: #38a169;
}

.status-badge.inactive {
  background: #fed7d7;
  color: #e53e3e;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.status-dot.active {
  background: #38a169;
  box-shadow: 0 0 6px #38a169;
}

.status-dot.inactive {
  background: #e53e3e;
  box-shadow: 0 0 6px #e53e3e;
}

.last-active-text {
  color: #718096;
  font-size: 0.9rem;
  font-weight: 500;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.btn-action {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-action.edit {
  background: #fffaf0;
  color: #dd6b20;
}

.btn-action.edit:hover {
  background: #feebc8;
  transform: scale(1.1);
}

.btn-action.activate {
  background: #f0fff4;
  color: #38a169;
}

.btn-action.activate:hover {
  background: #c6f6d5;
  transform: scale(1.1);
}

.btn-action.deactivate {
  background: #fed7d7;
  color: #e53e3e;
}

.btn-action.deactivate:hover {
  background: #feb2b2;
  transform: scale(1.1);
}

.btn-action.delete {
  background: #fed7d7;
  color: #e53e3e;
}

.btn-action.delete:hover {
  background: #feb2b2;
  transform: scale(1.1);
}

.action-icon {
  font-size: 1rem;
}

/* Empty State */
.empty-state {
  padding: 4rem 2rem;
  text-align: center;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1.5rem;
  opacity: 0.5;
}

.empty-state h3 {
  color: #4a5568;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #718096;
  margin-bottom: 2rem;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 2rem;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  background: white;
  border-radius: 20px;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
  max-width: 500px;
  width: 100%;
  animation: modalSlideIn 0.3s ease;
}

@keyframes modalSlideIn {
  from { opacity: 0; transform: scale(0.9) translateY(-20px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem 2rem 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h2 {
  margin: 0;
  color: #1a202c;
  font-size: 1.5rem;
  font-weight: 700;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #718096;
  transition: color 0.3s ease;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.modal-close:hover {
  background: #f7fafc;
  color: #4a5568;
}

.modal-body {
  padding: 1.5rem 2rem;
}

.user-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  color: #4a5568;
  font-weight: 600;
  font-size: 0.9rem;
}

.form-group input,
.form-group select {
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  background: white;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #4299e1;
  box-shadow: 0 0 0 3px rgba(66, 153, 225, 0.1);
}

.modal-footer {
  display: flex;
  gap: 1rem;
  padding: 1rem 2rem 2rem;
  border-top: 1px solid #e2e8f0;
  justify-content: flex-end;
}

.btn-secondary {
  background: #f7fafc;
  color: #4a5568;
  border: 2px solid #e2e8f0;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background: #edf2f7;
  border-color: #cbd5e0;
}

/* Delete Modal */
.delete-modal {
  max-width: 420px;
  text-align: center;
}

.delete-modal .modal-header {
  flex-direction: column;
  text-align: center;
  gap: 1rem;
  padding: 2.5rem 2rem 1rem;
}

.modal-icon {
  font-size: 3rem;
  width: 80px;
  height: 80px;
  background: #fff3cd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.modal-title h3 {
  color: #1a202c;
  margin-bottom: 0.5rem;
}

.modal-title p {
  color: #718096;
  margin: 0.5rem 0;
  line-height: 1.5;
}

.warning-text {
  color: #e53e3e !important;
  font-weight: 600;
}

.btn-danger {
  background: #e53e3e;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-danger:hover {
  background: #c53030;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(229, 62, 62, 0.3);
}

/* Responsive Design */
@media (max-width: 1024px) {
  .header-content {
    flex-direction: column;
    gap: 1.5rem;
  }
  
  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .search-box {
    flex: 1;
  }
}

@media (max-width: 768px) {
  .users-management {
    padding: 0 1rem;
  }
  
  .page-header {
    padding: 1.5rem 1rem 1rem;
  }
  
  .success-message {
    margin: 0 1rem;
    padding: 1rem;
  }
  
  .stats-overview {
    grid-template-columns: repeat(2, 1fr);
    padding: 1.5rem 1rem;
    gap: 1rem;
  }
  
  .users-table-container {
    padding: 0 1rem 1.5rem;
  }
  
  .table-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .table-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .action-buttons-group {
    flex-direction: column;
    width: 100%;
    gap: 0.5rem;
  }
  
  .btn-view-all, .btn-primary {
    width: 100%;
    justify-content: center;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .modal-content {
    margin: 1rem;
  }
}

@media (max-width: 480px) {
  .header-text h1 {
    font-size: 1.8rem;
  }
  
  .stats-overview {
    grid-template-columns: 1fr;
  }
  
  .header-actions {
    flex-direction: column;
    gap: 1rem;
  }
  
  .search-box {
    width: 100%;
  }
  
  .search-input {
    width: 100%;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .btn-action {
    width: 32px;
    height: 32px;
  }
}
</style>




//////