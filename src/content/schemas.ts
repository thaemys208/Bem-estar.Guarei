import { z } from 'zod';
export const schemas = {
  pages: {
    login: z.object({
      "hero": z.object({
        "title": z.string(),
        "subtitle": z.string(),
        "description": z.string(),
        "copyright": z.string()
      }),
      "stats": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "value": z.string()
      })),
      "form": z.object({
        "heading": z.string(),
        "subheading": z.string(),
        "passwordLabel": z.string(),
        "forgotPassword": z.string(),
        "submitButton": z.string(),
        "loadingText": z.string(),
        "noAccount": z.string(),
        "requestAccess": z.string(),
        "errorIdentificador": z.string(),
        "errorSenha": z.string()
      }),
      "accessibility": z.object({
        "buttonTitle": z.string(),
        "buttonSubtitle": z.string(),
        "modalTitle": z.string(),
        "modalSubtitle": z.string(),
        "closeButton": z.string(),
        "phoneTitle": z.string(),
        "phoneSubtitle": z.string(),
        "phoneNumber": z.string(),
        "readerTitle": z.string(),
        "readerSubtitle": z.string(),
        "keyboardTitle": z.string(),
        "keyboardSubtitle": z.string(),
        "tutorialTitle": z.string(),
        "tutorialSubtitle": z.string()
      })
    }),
    home: z.object({
      "familyMembers": z.array(z.object({
        "id": z.string(),
        "name": z.string(),
        "role": z.string(),
        "initials": z.string(),
        "color": z.string(),
        "status": z.string()
      })),
      "appointments": z.array(z.object({
        "id": z.string(),
        "doctor": z.string(),
        "specialty": z.string(),
        "date": z.string(),
        "time": z.string(),
        "member": z.string(),
        "initials": z.string(),
        "color": z.string()
      }))
    }),
    membros: z.object({
      "colorOptions": z.array(z.object({
        "value": z.string(),
        "label": z.string(),
        "id": z.string()
      })),
      "statusOptions": z.array(z.string()),
      "bloodTypes": z.array(z.string()),
      "roleOptions": z.array(z.string())
    }),
    consultas: z.object({
      "specialties": z.array(z.string()),
      "statusLabels": z.object({
        "agendada": z.string(),
        "realizada": z.string(),
        "cancelada": z.string()
      }),
      "filterLabels": z.object({
        "todas": z.string(),
        "agendada": z.string(),
        "realizada": z.string(),
        "cancelada": z.string()
      }),
      "emptyState": z.object({
        "title": z.string(),
        "hint": z.string()
      })
    }),
    medicamentos: z.object({
      "medColors": z.array(z.object({
        "value": z.string(),
        "label": z.string(),
        "id": z.string()
      })),
      "frequenciaLabels": z.object({
        "diario": z.string(),
        "2x_dia": z.string(),
        "3x_dia": z.string(),
        "semanal": z.string(),
        "mensal": z.string(),
        "conforme_necessario": z.string()
      }),
      "emptyState": z.object({
        "hoje": z.string(),
        "todos": z.string()
      })
    }),
    exames: z.object({
      "emptyState": z.object({
        "title": z.string(),
        "consultasEmpty": z.string(),
        "consultasHint": z.string()
      }),
      "categories": z.object({
        "exame": z.array(z.string()),
        "receita": z.array(z.string())
      })
    }),
    sinais_vitais: z.object({
      "pageTitle": z.string(),
      "pageDescription": z.string(),
      "addButton": z.string(),
      "saveButton": z.string(),
      "cancelButton": z.string(),
      "editButton": z.string(),
      "deleteButton": z.string(),
      "emptyTitle": z.string(),
      "emptyHint": z.string(),
      "filterAll": z.string(),
      "notesPlaceholder": z.string(),
      "notesLabel": z.string(),
      "memberLabel": z.string(),
      "memberPlaceholder": z.string(),
      "dateLabel": z.string(),
      "timeLabel": z.string(),
      "statusLabels": z.object({
        "normal": z.string(),
        "atencao": z.string(),
        "critico": z.string()
      }),
      "tipos": z.object({
        "pressao": z.object({
          "label": z.string(),
          "unidade": z.string(),
          "normal": z.string(),
          "placeholder1": z.string(),
          "placeholder2": z.string(),
          "hint": z.string()
        }),
        "frequencia": z.object({
          "label": z.string(),
          "unidade": z.string(),
          "normal": z.string(),
          "placeholder1": z.string(),
          "hint": z.string()
        }),
        "temperatura": z.object({
          "label": z.string(),
          "unidade": z.string(),
          "normal": z.string(),
          "placeholder1": z.string(),
          "hint": z.string()
        }),
        "saturacao": z.object({
          "label": z.string(),
          "unidade": z.string(),
          "normal": z.string(),
          "placeholder1": z.string(),
          "hint": z.string()
        }),
        "glicemia": z.object({
          "label": z.string(),
          "unidade": z.string(),
          "normal": z.string(),
          "placeholder1": z.string(),
          "hint": z.string()
        }),
        "frequencia_resp": z.object({
          "label": z.string(),
          "unidade": z.string(),
          "normal": z.string(),
          "placeholder1": z.string(),
          "hint": z.string()
        })
      }),
      "referenceTitle": z.string(),
      "recentTitle": z.string(),
      "modalAddTitle": z.string(),
      "modalEditTitle": z.string(),
      "selectTipoLabel": z.string(),
      "trendUp": z.string(),
      "trendDown": z.string(),
      "trendStable": z.string()
    }),
    laboratorio: z.object({
      "pageTitle": z.string(),
      "pageDescription": z.string(),
      "addButton": z.string(),
      "saveButton": z.string(),
      "cancelButton": z.string(),
      "editButton": z.string(),
      "deleteButton": z.string(),
      "emptyTitle": z.string(),
      "emptyHint": z.string(),
      "filterAll": z.string(),
      "memberLabel": z.string(),
      "categoryLabel": z.string(),
      "memberPlaceholder": z.string(),
      "categoryPlaceholder": z.string(),
      "dateLabel": z.string(),
      "labLabel": z.string(),
      "labPlaceholder": z.string(),
      "doctorLabel": z.string(),
      "doctorPlaceholder": z.string(),
      "titleLabel": z.string(),
      "titlePlaceholder": z.string(),
      "notesLabel": z.string(),
      "notesPlaceholder": z.string(),
      "itensLabel": z.string(),
      "addItemButton": z.string(),
      "itemNamePlaceholder": z.string(),
      "itemValuePlaceholder": z.string(),
      "itemUnitPlaceholder": z.string(),
      "itemRefPlaceholder": z.string(),
      "modalAddTitle": z.string(),
      "modalEditTitle": z.string(),
      "statusLabels": z.object({
        "normal": z.string(),
        "alterado": z.string(),
        "critico": z.string()
      }),
      "overallStatus": z.string(),
      "itemsCount": z.string(),
      "alteredCount": z.string(),
      "referenceLabel": z.string(),
      "labName": z.string(),
      "doctorName": z.string()
    }),
    cuidadores: z.object({
      "pageTitle": z.string(),
      "pageDescription": z.string(),
      "addButton": z.string(),
      "saveButton": z.string(),
      "cancelButton": z.string(),
      "editButton": z.string(),
      "deleteButton": z.string(),
      "permissionsButton": z.string(),
      "emptyTitle": z.string(),
      "emptyHint": z.string(),
      "modalAddTitle": z.string(),
      "modalEditTitle": z.string(),
      "permissionsTitle": z.string(),
      "permissionsHint": z.string(),
      "nameLabel": z.string(),
      "namePlaceholder": z.string(),
      "emailLabel": z.string(),
      "emailPlaceholder": z.string(),
      "phoneLabel": z.string(),
      "phonePlaceholder": z.string(),
      "roleLabel": z.string(),
      "rolePlaceholder": z.string(),
      "notesLabel": z.string(),
      "notesPlaceholder": z.string(),
      "statusLabel": z.string(),
      "activeLabel": z.string(),
      "inactiveLabel": z.string(),
      "accessLabel": z.string(),
      "noAccessLabel": z.string(),
      "allAccessLabel": z.string(),
      "partialAccessLabel": z.string(),
      "modulesTitle": z.string(),
      "savePermissionsButton": z.string(),
      "roles": z.object({
        "admin": z.string(),
        "cuidador": z.string(),
        "familiar": z.string(),
        "medico": z.string()
      }),
      "modules": z.object({
        "consultas": z.string(),
        "medicamentos": z.string(),
        "exames": z.string(),
        "sinais_vitais": z.string(),
        "laboratorio": z.string(),
        "historico": z.string(),
        "saude_feminina": z.string(),
        "gestacao": z.string(),
        "peso": z.string()
      })
    }),
    notificacoes: z.object({
      "pageTitle": z.string(),
      "pageDescription": z.string(),
      "saveButton": z.string(),
      "savedMessage": z.string(),
      "channelTitle": z.string(),
      "channelHint": z.string(),
      "silenceTitle": z.string(),
      "silenceHint": z.string(),
      "silenceFrom": z.string(),
      "silenceTo": z.string(),
      "silenceToggle": z.string(),
      "categoriesTitle": z.string(),
      "categoriesHint": z.string(),
      "channels": z.object({
        "push": z.string(),
        "email": z.string(),
        "sms": z.string()
      }),
      "categories": z.object({
        "medicamentos": z.object({
          "label": z.string(),
          "hint": z.string()
        }),
        "consultas": z.object({
          "label": z.string(),
          "hint": z.string()
        }),
        "exames": z.object({
          "label": z.string(),
          "hint": z.string()
        }),
        "sinais_vitais": z.object({
          "label": z.string(),
          "hint": z.string()
        }),
        "laboratorio": z.object({
          "label": z.string(),
          "hint": z.string()
        }),
        "peso": z.object({
          "label": z.string(),
          "hint": z.string()
        }),
        "gestacao": z.object({
          "label": z.string(),
          "hint": z.string()
        }),
        "vacinas": z.object({
          "label": z.string(),
          "hint": z.string()
        })
      }),
      "antecedenceTitle": z.string(),
      "antecedenceOptions": z.object({
        "15min": z.string(),
        "30min": z.string(),
        "1h": z.string(),
        "2h": z.string(),
        "1d": z.string(),
        "2d": z.string()
      })
    }),
    configuracoes: z.object({
      "pageTitle": z.string(),
      "pageDescription": z.string(),
      "saveButton": z.string(),
      "savedMessage": z.string(),
      "sections": z.object({
        "profile": z.string(),
        "appearance": z.string(),
        "privacy": z.string(),
        "data": z.string(),
        "about": z.string()
      }),
      "profile": z.object({
        "nameLabel": z.string(),
        "namePlaceholder": z.string(),
        "emailLabel": z.string(),
        "emailPlaceholder": z.string(),
        "phoneLabel": z.string(),
        "phonePlaceholder": z.string(),
        "cityLabel": z.string(),
        "cityPlaceholder": z.string()
      }),
      "appearance": z.object({
        "themeLabel": z.string(),
        "themeLight": z.string(),
        "themeDark": z.string(),
        "themeSystem": z.string(),
        "fontSizeLabel": z.string(),
        "fontSizeSmall": z.string(),
        "fontSizeNormal": z.string(),
        "fontSizeLarge": z.string(),
        "fontSizeXLarge": z.string()
      }),
      "privacy": z.object({
        "pinLabel": z.string(),
        "pinHint": z.string(),
        "biometricLabel": z.string(),
        "biometricHint": z.string(),
        "autoLockLabel": z.string(),
        "autoLockHint": z.string(),
        "autoLockOptions": z.object({
          "1min": z.string(),
          "5min": z.string(),
          "15min": z.string(),
          "30min": z.string(),
          "never": z.string()
        })
      }),
      "data": z.object({
        "backupLabel": z.string(),
        "backupHint": z.string(),
        "exportLabel": z.string(),
        "exportHint": z.string(),
        "exportButton": z.string(),
        "clearLabel": z.string(),
        "clearHint": z.string(),
        "clearButton": z.string()
      }),
      "about": z.object({
        "versionLabel": z.string(),
        "versionValue": z.string(),
        "buildLabel": z.string(),
        "buildValue": z.string(),
        "developerLabel": z.string(),
        "developerValue": z.string(),
        "termsLabel": z.string(),
        "privacyLabel": z.string(),
        "supportLabel": z.string()
      }),
      "logoutButton": z.string(),
      "logoutConfirm": z.string()
    }),
    permissoes_membros: z.object({
      "pageTitle": z.string(),
      "pageDescription": z.string(),
      "saveButton": z.string(),
      "savedMessage": z.string(),
      "canViewLabel": z.string(),
      "allLabel": z.string(),
      "noneLabel": z.string(),
      "selfNote": z.string(),
      "modulesTitle": z.string(),
      "modulesSectionHint": z.string(),
      "emptyHint": z.string(),
      "memberSectionTitle": z.string(),
      "viewerLabel": z.string(),
      "targetLabel": z.string(),
      "modules": z.object({
        "consultas": z.string(),
        "medicamentos": z.string(),
        "exames": z.string(),
        "sinais_vitais": z.string(),
        "laboratorio": z.string(),
        "historico": z.string(),
        "saude_feminina": z.string(),
        "gestacao": z.string(),
        "peso": z.string()
      })
    }),
    avisos: z.object({
      "pageTitle": z.string(),
      "pageDescription": z.string(),
      "emptyTitle": z.string(),
      "emptySubtitle": z.string(),
      "markAllRead": z.string(),
      "filterAll": z.string(),
      "filterUnread": z.string(),
      "notifications": z.array(z.object({
        "id": z.string(),
        "type": z.string(),
        "title": z.string(),
        "body": z.string(),
        "time": z.string(),
        "read": z.boolean()
      }))
    }),
    esqueci_senha: z.object({
      "pageTitle": z.string(),
      "pageDescription": z.string(),
      "step1Title": z.string(),
      "step1Subtitle": z.string(),
      "step2Title": z.string(),
      "step2Subtitle": z.string(),
      "step3Title": z.string(),
      "step3Subtitle": z.string(),
      "step4Title": z.string(),
      "step4Subtitle": z.string(),
      "btnEnviar": z.string(),
      "btnEnviando": z.string(),
      "btnVerificar": z.string(),
      "btnVerificando": z.string(),
      "btnSalvar": z.string(),
      "btnSalvando": z.string(),
      "btnEntrar": z.string(),
      "btnVoltar": z.string(),
      "btnVoltarLogin": z.string(),
      "btnReenviar": z.string(),
      "labelCodigo": z.string(),
      "labelNovaSenha": z.string(),
      "labelConfirmar": z.string(),
      "placeholderNovaSenha": z.string(),
      "placeholderConfirmar": z.string(),
      "erroCampoVazio": z.string(),
      "erroCodigo": z.string(),
      "erroSenhaCurta": z.string(),
      "erroSenhaDiferente": z.string(),
      "senhasCoincidentes": z.string(),
      "forcaFraca": z.string(),
      "forcaRegular": z.string(),
      "forcaBoa": z.string(),
      "forcaForte": z.string(),
      "forcaLabel": z.string(),
      "leftTitle": z.string(),
      "leftDesc": z.string(),
      "copyright": z.string(),
      "progressLabels": z.array(z.string()),
      "steps": z.array(z.object({
        "id": z.string(),
        "label": z.string()
      }))
    }),
    criar_conta: z.object({
      "pageTitle": z.string(),
      "pageDescription": z.string(),
      "heading": z.string(),
      "subheading": z.string(),
      "labelNome": z.string(),
      "placeholderNome": z.string(),
      "labelEmail": z.string(),
      "placeholderEmail": z.string(),
      "labelTelefone": z.string(),
      "placeholderTelefone": z.string(),
      "labelCPF": z.string(),
      "placeholderCPF": z.string(),
      "labelSenha": z.string(),
      "placeholderSenha": z.string(),
      "labelConfirmar": z.string(),
      "placeholderConfirmar": z.string(),
      "labelTermos": z.string(),
      "linkTermos": z.string(),
      "linkPrivacidade": z.string(),
      "conjuncaoTermos": z.string(),
      "btnCriar": z.string(),
      "btnCriando": z.string(),
      "jaTemConta": z.string(),
      "linkLogin": z.string(),
      "erroNome": z.string(),
      "erroEmail": z.string(),
      "erroTelefone": z.string(),
      "erroCPF": z.string(),
      "erroSenhaCurta": z.string(),
      "erroSenhaDiferente": z.string(),
      "erroTermos": z.string(),
      "senhasCoincidentes": z.string(),
      "forcaLabel": z.string(),
      "forcaFraca": z.string(),
      "forcaRegular": z.string(),
      "forcaBoa": z.string(),
      "forcaForte": z.string(),
      "sucessoTitulo": z.string(),
      "sucessoSubtitulo": z.string(),
      "btnEntrar": z.string(),
      "leftTitle": z.string(),
      "leftDesc": z.string(),
      "leftFeatures": z.array(z.object({
        "id": z.string(),
        "icon": z.string(),
        "label": z.string()
      })),
      "copyright": z.string()
    })
  }
};
export type Schemas = typeof schemas;
