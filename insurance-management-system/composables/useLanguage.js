export const useLanguage = () => {
    const currentLanguage = useState('language', () => 'en')

    // Global translations for entire system
    const translations = {
        en: {
            // ... your existing English translations (keep all)

            // Add missing translations for pages
            users: {
                title: 'Users Management',
                subtitle: 'Manage system users and their permissions',
                addUser: 'Add User',
                createUser: 'Create User',
                user: 'User',
                role: 'Role',
                department: 'Department',
                status: 'Status',
                lastLogin: 'Last Login',
                allStatus: 'All Status',
                allRoles: 'All Roles',
                active: 'Active',
                inactive: 'Inactive',
                fullName: 'Full Name',
                email: 'Email Address',
                namePlaceholder: 'Enter full name',
                emailPlaceholder: 'Enter email address',
                selectRole: 'Select Role',
                selectDepartment: 'Select Department',
                noUsersFound: 'No users found',
                noUsersDescription: 'Try adjusting your search or add new users'
            },

            // Dashboard translations
            dashboard: {
                title: 'Dashboard',
                subtitle: 'Welcome to your insurance management dashboard',
                totalUsers: 'Total Users',
                activePolicies: 'Active Policies',
                pendingClaims: 'Pending Claims',
                totalRevenue: 'Total Revenue',
                policySales: 'Policy Sales Trend',
                claimsDistribution: 'Claims Distribution',
                recentActivity: 'Recent Activity',
                quickActions: 'Quick Actions',
                addUser: 'Add User',
                createPolicy: 'Create Policy',
                processClaim: 'Process Claim',
                generateReport: 'Generate Report'
            },

            // Common actions
            common: {
                save: 'Save',
                cancel: 'Cancel',
                delete: 'Delete',
                edit: 'Edit',
                view: 'View',
                viewAll: 'View All',
                search: 'Search...',
                loading: 'Loading...',
                success: 'Success!',
                error: 'Error!',
                actions: 'Actions'
            },

            // Roles
            roles: {
                admin: 'Administrator',
                agent: 'Insurance Agent',
                client: 'Client'
            },

            // Departments
            departments: {
                sales: 'Sales',
                claims: 'Claims',
                underwriting: 'Underwriting'
            }
        },
        fr: {
            // ... your existing French translations

            // Add French translations for new keys
            users: {
                title: 'Gestion des Utilisateurs',
                subtitle: 'Gérer les utilisateurs du système et leurs permissions',
                addUser: 'Ajouter un Utilisateur',
                createUser: 'Créer un Utilisateur',
                user: 'Utilisateur',
                role: 'Rôle',
                department: 'Département',
                status: 'Statut',
                lastLogin: 'Dernière Connexion',
                allStatus: 'Tous les Statuts',
                allRoles: 'Tous les Rôles',
                active: 'Actif',
                inactive: 'Inactif',
                fullName: 'Nom Complet',
                email: 'Adresse Email',
                namePlaceholder: 'Entrez le nom complet',
                emailPlaceholder: 'Entrez l\'adresse email',
                selectRole: 'Sélectionner un Rôle',
                selectDepartment: 'Sélectionner un Département',
                noUsersFound: 'Aucun utilisateur trouvé',
                noUsersDescription: 'Essayez d\'ajuster votre recherche ou ajoutez de nouveaux utilisateurs'
            },

            dashboard: {
                title: 'Tableau de Bord',
                subtitle: 'Bienvenue dans votre tableau de bord de gestion d\'assurance',
                totalUsers: 'Utilisateurs Totaux',
                activePolicies: 'Polices Actives',
                pendingClaims: 'Réclamations en Attente',
                totalRevenue: 'Revenu Total',
                policySales: 'Tendance des Ventes de Polices',
                claimsDistribution: 'Distribution des Réclamations',
                recentActivity: 'Activité Récente',
                quickActions: 'Actions Rapides',
                addUser: 'Ajouter un Utilisateur',
                createPolicy: 'Créer une Police',
                processClaim: 'Traiter une Réclamation',
                generateReport: 'Générer un Rapport'
            },

            common: {
                save: 'Sauvegarder',
                cancel: 'Annuler',
                delete: 'Supprimer',
                edit: 'Modifier',
                view: 'Voir',
                viewAll: 'Voir Tout',
                search: 'Rechercher...',
                loading: 'Chargement...',
                success: 'Succès!',
                error: 'Erreur!',
                actions: 'Actions'
            },

            roles: {
                admin: 'Administrateur',
                agent: 'Agent d\'Assurance',
                client: 'Client'
            },

            departments: {
                sales: 'Ventes',
                claims: 'Réclamations',
                underwriting: 'Souscription'
            }
        },
        rw: {
            // ... your existing Kinyarwanda translations

            // Add Kinyarwanda translations for new keys
            users: {
                title: 'Gucunga Abakoresha',
                subtitle: 'Gucunga abakoresha ba sisitemu n\'uburenganzira',
                addUser: 'Ongeramo Umukoresha',
                createUser: 'Kora Umukoresha',
                user: 'Umukoresha',
                role: 'Urufunguzo',
                department: 'Departimanti',
                status: 'Imimerere',
                lastLogin: 'Kwinjira Bwa Nyuma',
                allStatus: 'Imimerere Yose',
                allRoles: 'Urufunguzo Rwose',
                active: 'Gikora',
                inactive: 'Ntigikora',
                fullName: 'Amazina Yuzuye',
                email: 'Aderesi ya Email',
                namePlaceholder: 'Andika amazina yuzuye',
                emailPlaceholder: 'Andika aderesi ya email',
                selectRole: 'Hitamo Urufunguzo',
                selectDepartment: 'Hitamo Departimanti',
                noUsersFound: 'Ntawumukoresha abonetse',
                noUsersDescription: 'Gerageza gushaka byongeye cyangwa ongeramo abakoresha bashya'
            },

            dashboard: {
                title: 'Ikibaho',
                subtitle: 'Murakaza neza mu kibaho cyawe cyo gucunga inshoramari',
                totalUsers: 'Abakoresha Bose',
                activePolicies: 'Inshoramari Zikora',
                pendingClaims: 'Ibyifuzo Biri Gutegereza',
                totalRevenue: 'Amafaranga Yose',
                policySales: 'Imiterere yo Kugurisha Inshoramari',
                claimsDistribution: 'Gusarura Ibyifuzo',
                recentActivity: 'Ibikorwa Byakozwe Bwakiriye',
                quickActions: 'Ibikorwa Vuba',
                addUser: 'Ongeramo Umukoresha',
                createPolicy: 'Kora Inshoramari',
                processClaim: 'Kora Icyifuzo',
                generateReport: 'Kora Raporo'
            },

            common: {
                save: 'Bika',
                cancel: 'Hagarika',
                delete: 'Siba',
                edit: 'Hindura',
                view: 'Reba',
                viewAll: 'Reba Byose',
                search: 'Shaka...',
                loading: 'Birimo...',
                success: 'Byakunze!',
                error: 'Ikosa!',
                actions: 'Ibikorwa'
            },

            roles: {
                admin: 'Umuyobozi',
                agent: 'Ageni y\'Inshoramari',
                client: 'Umukiriya'
            },

            departments: {
                sales: 'Kugurisha',
                claims: 'Ibyifuzo',
                underwriting: 'Gushingura'
            }
        }
    }

    const getTranslation = (key) => {
        const keys = key.split('.')
        let value = translations[currentLanguage.value]

        for (const k of keys) {
            if (value && value[k]) {
                value = value[k]
            } else {
                // Fallback to English
                value = translations.en
                for (const fallbackKey of keys) {
                    if (value && value[fallbackKey]) {
                        value = value[fallbackKey]
                    } else {
                        value = undefined
                        break
                    }
                }
                break
            }
        }

        return value || key
    }

    const setLanguage = (languageCode) => {
        currentLanguage.value = languageCode
        if (process.client) {
            localStorage.setItem('neemaInsuranceLanguage', languageCode)
            document.documentElement.lang = languageCode

            // Emit global event for language change
            window.dispatchEvent(new CustomEvent('languageChanged', {
                detail: { language: languageCode }
            }))
        }
    }

    // Initialize language
    const initializeLanguage = () => {
        if (process.client) {
            const savedLanguage = localStorage.getItem('neemaInsuranceLanguage')
            if (savedLanguage) {
                currentLanguage.value = savedLanguage
                document.documentElement.lang = savedLanguage
            }
        }
    }

    // Provide computed translations for reactivity
    const t = computed(() => {
        return (key) => getTranslation(key)
    })

    return {
        currentLanguage: readonly(currentLanguage),
        getTranslation,
        setLanguage,
        initializeLanguage,
        t
    }
}