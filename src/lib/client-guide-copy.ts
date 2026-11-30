import type { Locale } from './i18n';

interface ClientGuideFlowCopy {
  installTitle: string;
  installSteps: [string, string, string];
  launchTitle: string;
  launchSteps: [string, string, string];
  troubleshootTitle: string;
  troubleshootSteps: [string, string, string];
}

interface ClientGuideCopy extends ClientGuideFlowCopy {
  eyebrow: string;
  protocolSuffix: string;
  keyTitle: string;
  keyIntro: string;
  consoleLabel: string;
  configTitle: string;
  configHeader: string;
  valueHeader: string;
  keyField: string;
  keyValue: string;
  baseField: string;
  modelField: string;
  modelValue: string;
  anthropicNote: string;
  openaiNote: string;
  hintFullPrefix: string;
  hintFullSuffix: string;
  hintShortPrefix: string;
  hintShortSuffix: string;
  verifyTitle: string;
  verifySteps: [string, string, string];
}

const CLIENT_GUIDE_FLOW_COPY: Record<Locale, ClientGuideFlowCopy> = {
  'zh': {
    installTitle: '安装并准备',
    launchTitle: '启动客户端',
    troubleshootTitle: '常见排错',
    installSteps: ['从 {{name}} 官方渠道安装或打开客户端。', '在设置中找到自定义服务商、API 或模型提供商入口。', '确认客户端支持 {{protocol}} 兼容接口。'],
    launchSteps: ['重新启动或打开客户端。', '完成首次授权、工作区或信任提示。', '确认客户端已加载刚保存的配置。'],
    troubleshootSteps: ['401/403：检查 API Key 和分组权限。', '连接失败：确认 Base URL 为 {{baseUrl}}，不要重复追加 {{protocolPath}}。', '模型不存在：使用支持列表中的准确模型 ID 并重启客户端。'],
  },
  'en': {
    installTitle: 'Install and prepare',
    launchTitle: 'Start the client',
    troubleshootTitle: 'Troubleshooting',
    installSteps: ['Install or open {{name}} from its official channel.', 'In Settings, find the custom provider, API, or model provider entry.', 'Confirm support for the {{protocol}}-compatible protocol.'],
    launchSteps: ['Restart or reopen the client when required.', 'Complete first-run authorization, workspace, or trust prompts.', 'Confirm that the client loaded the saved settings.'],
    troubleshootSteps: ['401/403: confirm the API key and group permissions.', 'Connection failure: use {{baseUrl}} and do not append {{protocolPath}} twice.', 'Model not found: use an exact supported model ID and restart the client.'],
  },
  'fr': {
    installTitle: 'Installer et préparer',
    launchTitle: 'Démarrer le client',
    troubleshootTitle: 'Résoudre les problèmes courants',
    installSteps: ['Installez ou ouvrez {{name}} depuis son canal officiel.', 'Dans les paramètres, cherchez le fournisseur personnalisé, l’API ou le fournisseur de modèles.', 'Vérifiez la compatibilité avec le protocole {{protocol}}.'],
    launchSteps: ['Redémarrez ou rouvrez le client si nécessaire.', 'Terminez les autorisations et demandes de confiance au premier démarrage.', 'Vérifiez que le client a chargé les paramètres enregistrés.'],
    troubleshootSteps: ['401/403 : vérifiez la clé et les droits de son groupe.', 'Échec de connexion : utilisez {{baseUrl}} sans ajouter {{protocolPath}} deux fois.', 'Modèle introuvable : utilisez un identifiant pris en charge et redémarrez le client.'],
  },
  'es': {
    installTitle: 'Instalar y preparar',
    launchTitle: 'Iniciar el cliente',
    troubleshootTitle: 'Resolver problemas habituales',
    installSteps: ['Instala o abre {{name}} desde su canal oficial.', 'En Ajustes, busca el proveedor personalizado, la API o el proveedor de modelos.', 'Confirma la compatibilidad con el protocolo {{protocol}}.'],
    launchSteps: ['Reinicia o vuelve a abrir el cliente si es necesario.', 'Completa las autorizaciones y solicitudes de confianza iniciales.', 'Confirma que el cliente cargó la configuración guardada.'],
    troubleshootSteps: ['401/403: comprueba la clave y los permisos de su grupo.', 'Error de conexión: usa {{baseUrl}} sin añadir {{protocolPath}} dos veces.', 'Modelo no encontrado: usa un ID compatible exacto y reinicia el cliente.'],
  },
  'pt': {
    installTitle: 'Instalar e preparar',
    launchTitle: 'Iniciar o cliente',
    troubleshootTitle: 'Resolver problemas comuns',
    installSteps: ['Instale ou abra {{name}} pelo canal oficial.', 'Em Configurações, encontre o provedor personalizado, a API ou o provedor de modelos.', 'Confirme o suporte ao protocolo compatível com {{protocol}}.'],
    launchSteps: ['Reinicie ou reabra o cliente quando necessário.', 'Conclua as autorizações e solicitações de confiança iniciais.', 'Confirme que o cliente carregou as configurações salvas.'],
    troubleshootSteps: ['401/403: confirme a chave e as permissões do grupo.', 'Falha de conexão: use {{baseUrl}} sem acrescentar {{protocolPath}} duas vezes.', 'Modelo não encontrado: use um ID compatível exato e reinicie o cliente.'],
  },
  'ru': {
    installTitle: 'Установите и подготовьте клиент',
    launchTitle: 'Запустите клиент',
    troubleshootTitle: 'Распространённые проблемы',
    installSteps: ['Установите или откройте {{name}} из официального источника.', 'В настройках найдите пользовательского провайдера, API или провайдера моделей.', 'Проверьте поддержку протокола {{protocol}}.'],
    launchSteps: ['Перезапустите или снова откройте клиент.', 'Завершите авторизацию и подтверждения при первом запуске.', 'Убедитесь, что клиент загрузил сохранённые настройки.'],
    troubleshootSteps: ['401/403: проверьте ключ и права его группы.', 'Ошибка подключения: используйте {{baseUrl}} без повторного добавления {{protocolPath}}.', 'Модель не найдена: укажите точный поддерживаемый ID и перезапустите клиент.'],
  },
  'ja': {
    installTitle: 'インストールと準備',
    launchTitle: 'クライアントを起動する',
    troubleshootTitle: 'よくある問題を解決する',
    installSteps: ['{{name}} を公式の配布元からインストールまたは起動します。', '設定でカスタムプロバイダー、API、モデルプロバイダーを探します。', '{{protocol}} 互換プロトコルへの対応を確認します。'],
    launchSteps: ['必要に応じてクライアントを再起動または再度開きます。', '初回の認証や信頼確認を完了します。', '保存した設定が読み込まれたことを確認します。'],
    troubleshootSteps: ['401/403：API キーとグループ権限を確認します。', '接続失敗：{{baseUrl}} を使い、{{protocolPath}} を二重に追加しません。', 'モデルが見つからない場合は正確な ID を使い再起動します。'],
  },
  'vi': {
    installTitle: 'Cài đặt và chuẩn bị',
    launchTitle: 'Khởi động client',
    troubleshootTitle: 'Xử lý lỗi thường gặp',
    installSteps: ['Cài đặt hoặc mở {{name}} từ kênh chính thức.', 'Trong Cài đặt, tìm nhà cung cấp tùy chỉnh, API hoặc model provider.', 'Xác nhận hỗ trợ giao thức tương thích {{protocol}}.'],
    launchSteps: ['Khởi động lại hoặc mở lại client khi cần.', 'Hoàn tất xác thực và yêu cầu tin cậy lần đầu.', 'Xác nhận client đã tải cấu hình đã lưu.'],
    troubleshootSteps: ['401/403: kiểm tra khóa API và quyền của nhóm.', 'Không kết nối được: dùng {{baseUrl}} và không thêm {{protocolPath}} hai lần.', 'Không tìm thấy model: dùng đúng ID được hỗ trợ rồi khởi động lại client.'],
  },
  'zh-TW': {
    installTitle: '安裝與準備',
    launchTitle: '啟動用戶端',
    troubleshootTitle: '常見排錯',
    installSteps: ['從 {{name}} 官方管道安裝或開啟用戶端。', '在設定中找到自訂服務商、API 或模型服務商入口。', '確認用戶端支援 {{protocol}} 相容協定。'],
    launchSteps: ['依要求重新啟動或開啟用戶端。', '完成首次授權、工作區或信任提示。', '確認用戶端已載入儲存的設定。'],
    troubleshootSteps: ['401/403：確認 API 金鑰與分組權限。', '連線失敗：使用 {{baseUrl}}，不要重複追加 {{protocolPath}}。', '找不到模型：使用支援清單中的完整 ID，然後重新啟動用戶端。'],
  },
};
const openaiNote = 'OpenAI 兼容客户端使用';
const anthropicNote = 'Anthropic 兼容客户端使用';

export const CLIENT_GUIDE_COPY: Record<Locale, ClientGuideCopy> = {
  zh: {
    ...CLIENT_GUIDE_FLOW_COPY['zh'],
    eyebrow: '客户端接入',
    protocolSuffix: '协议 · 使用 FishXCode 统一密钥',
    keyTitle: '一、准备 API Key',
    keyIntro: '先在 FishXCode 控制台创建 API Key，并完成充值或确认可用额度。',
    consoleLabel: '控制台',
    configTitle: '二、填写接入信息',
    configHeader: '配置项',
    valueHeader: '填写内容',
    keyField: 'API Key / Token',
    keyValue: 'FishXCode 控制台生成的密钥',
    baseField: 'Base URL / Endpoint',
    modelField: '模型名称',
    modelValue: '（可在模型列表中选择）',
    anthropicNote,
    openaiNote,
    hintFullPrefix: '若客户端要求完整地址，再按',
    hintFullSuffix: ' 等路径补全。',
    hintShortPrefix: '不要重复追加',
    hintShortSuffix: '。',
    verifyTitle: '三、保存并验证',
    verifySteps: ['选择刚配置的模型或自定义模型。', '发送一句简短测试提示词。', '收到正常响应后，再开始正式工作。']
  },
  en: {
    ...CLIENT_GUIDE_FLOW_COPY['en'],
    eyebrow: 'Client integration',
    protocolSuffix: ' protocol · one FishXCode API key',
    keyTitle: '1. Prepare an API key',
    keyIntro: 'Create an API key in the FishXCode console, then top up or confirm available quota.',
    consoleLabel: 'Console',
    configTitle: '2. Fill in the connection details',
    configHeader: 'Setting',
    valueHeader: 'Value',
    keyField: 'API Key / Token',
    keyValue: 'The key generated in the FishXCode console',
    baseField: 'Base URL / Endpoint',
    modelField: 'Model',
    modelValue: '(choose one from the model catalog)',
    anthropicNote: 'Anthropic-compatible clients use',
    openaiNote: 'OpenAI-compatible clients use',
    hintFullPrefix: 'If your client requires the full URL, append',
    hintFullSuffix: ' to the base URL.',
    hintShortPrefix: 'Do not append',
    hintShortSuffix: ' again.',
    verifyTitle: '3. Save and verify',
    verifySteps: ['Select the configured or custom model.', 'Send a short test prompt.', 'A normal response confirms that the setup is ready for real work.']
  },
  fr: {
    ...CLIENT_GUIDE_FLOW_COPY['fr'],
    eyebrow: 'Intégration client',
    protocolSuffix: ' protocole · clé FishXCode unique',
    keyTitle: '1. Préparer une clé API',
    keyIntro: 'Créez une clé API dans la console FishXCode, puis rechargez le compte ou vérifiez le quota disponible.',
    consoleLabel: 'Console',
    configTitle: '2. Renseigner les informations de connexion',
    configHeader: 'Paramètre',
    valueHeader: 'Valeur',
    keyField: 'API Key / Token',
    keyValue: 'La clé générée dans la console FishXCode',
    baseField: 'Base URL / Endpoint',
    modelField: 'Modèle',
    modelValue: '(à choisir dans la liste des modèles)',
    anthropicNote: 'Les clients compatibles Anthropic utilisent',
    openaiNote: 'Les clients compatibles OpenAI utilisent',
    hintFullPrefix: 'Si votre client exige l’URL complète, ajoutez',
    hintFullSuffix: ' au chemin de base.',
    hintShortPrefix: 'Ne rajoutez pas',
    hintShortSuffix: ' une seconde fois.',
    verifyTitle: '3. Enregistrer et vérifier',
    verifySteps: ['Sélectionnez le modèle configuré ou personnalisé.', 'Envoyez un court message de test.', 'Une réponse normale confirme que la configuration est prête.']
  },
  es: {
    ...CLIENT_GUIDE_FLOW_COPY['es'],
    eyebrow: 'Integración de cliente',
    protocolSuffix: ' protocolo · una sola clave de FishXCode',
    keyTitle: '1. Preparar una API Key',
    keyIntro: 'Crea una API Key en la consola de FishXCode y recarga la cuenta o confirma el saldo disponible.',
    consoleLabel: 'Consola',
    configTitle: '2. Completar los datos de conexión',
    configHeader: 'Opción',
    valueHeader: 'Valor',
    keyField: 'API Key / Token',
    keyValue: 'La clave generada en la consola de FishXCode',
    baseField: 'Base URL / Endpoint',
    modelField: 'Modelo',
    modelValue: '(elígelo en la lista de modelos)',
    anthropicNote: 'Los clientes compatibles con Anthropic usan',
    openaiNote: 'Los clientes compatibles con OpenAI usan',
    hintFullPrefix: 'Si tu cliente requiere la URL completa, añade',
    hintFullSuffix: ' a la URL base.',
    hintShortPrefix: 'No añadas',
    hintShortSuffix: ' de nuevo.',
    verifyTitle: '3. Guardar y verificar',
    verifySteps: ['Selecciona el modelo configurado o personalizado.', 'Envía una instrucción de prueba breve.', 'Una respuesta normal confirma que la configuración está lista.']
  },
  pt: {
    ...CLIENT_GUIDE_FLOW_COPY['pt'],
    eyebrow: 'Integração do cliente',
    protocolSuffix: ' protocolo · uma única chave FishXCode',
    keyTitle: '1. Preparar uma API Key',
    keyIntro: 'Crie uma API Key no console do FishXCode e recarregue a conta ou confirme o saldo disponível.',
    consoleLabel: 'Console',
    configTitle: '2. Preencher os dados de conexão',
    configHeader: 'Configuração',
    valueHeader: 'Valor',
    keyField: 'API Key / Token',
    keyValue: 'A chave gerada no console do FishXCode',
    baseField: 'Base URL / Endpoint',
    modelField: 'Modelo',
    modelValue: '(escolha um na lista de modelos)',
    anthropicNote: 'Clientes compatíveis com Anthropic usam',
    openaiNote: 'Clientes compatíveis com OpenAI usam',
    hintFullPrefix: 'Se o seu cliente exigir a URL completa, acrescente',
    hintFullSuffix: ' à URL base.',
    hintShortPrefix: 'Não acrescente',
    hintShortSuffix: ' novamente.',
    verifyTitle: '3. Salvar e verificar',
    verifySteps: ['Selecione o modelo configurado ou personalizado.', 'Envie um prompt curto de teste.', 'Uma resposta normal confirma que a configuração está pronta.']
  },
  ru: {
    ...CLIENT_GUIDE_FLOW_COPY['ru'],
    eyebrow: 'Интеграция клиента',
    protocolSuffix: ' протокол · единый ключ FishXCode',
    keyTitle: '1. Подготовьте API Key',
    keyIntro: 'Создайте API Key в консоли FishXCode, затем пополните баланс или проверьте доступную квоту.',
    consoleLabel: 'Консоль',
    configTitle: '2. Заполните параметры подключения',
    configHeader: 'Параметр',
    valueHeader: 'Значение',
    keyField: 'API Key / Token',
    keyValue: 'Ключ, созданный в консоли FishXCode',
    baseField: 'Base URL / Endpoint',
    modelField: 'Модель',
    modelValue: '(выберите в списке моделей)',
    anthropicNote: 'Клиенты, совместимые с Anthropic, используют',
    openaiNote: 'Клиенты, совместимые с OpenAI, используют',
    hintFullPrefix: 'Если клиенту нужен полный URL, добавьте',
    hintFullSuffix: ' к базовому адресу.',
    hintShortPrefix: 'Не добавляйте',
    hintShortSuffix: ' повторно.',
    verifyTitle: '3. Сохраните и проверьте',
    verifySteps: ['Выберите настроенную или пользовательскую модель.', 'Отправьте короткий тестовый запрос.', 'Обычный ответ подтверждает готовность настройки.']
  },
  ja: {
    ...CLIENT_GUIDE_FLOW_COPY['ja'],
    eyebrow: 'クライアント接続',
    protocolSuffix: ' プロトコル · FishXCode 共通キー',
    keyTitle: '1. API Key を準備する',
    keyIntro: 'FishXCode コンソールで API Key を作成し、チャージするか利用可能額を確認してください。',
    consoleLabel: 'コンソール',
    configTitle: '2. 接続情報を入力する',
    configHeader: '設定項目',
    valueHeader: '入力内容',
    keyField: 'API Key / Token',
    keyValue: 'FishXCode コンソールで生成したキー',
    baseField: 'Base URL / Endpoint',
    modelField: 'モデル',
    modelValue: '（モデルの一覧から選択）',
    anthropicNote: 'Anthropic 互換クライアントは',
    openaiNote: 'OpenAI 互換クライアントは',
    hintFullPrefix: 'クライアントが完全な URL を必要とする場合は、',
    hintFullSuffix: ' を末尾に追加してください。',
    hintShortPrefix: '末尾の',
    hintShortSuffix: ' は追加しないでください。',
    verifyTitle: '3. 保存して確認する',
    verifySteps: ['設定したモデルまたはカスタムモデルを選択します。', '短いテストプロンプトを送信します。', '正常に応答すれば実際の作業を開始できます。']
  },
  vi: {
    ...CLIENT_GUIDE_FLOW_COPY['vi'],
    eyebrow: 'Tích hợp client',
    protocolSuffix: ' giao thức · một khóa FishXCode duy nhất',
    keyTitle: '1. Chuẩn bị API Key',
    keyIntro: 'Tạo API Key trong bảng điều khiển FishXCode, sau đó nạp tiền hoặc xác minh hạn mức khả dụng.',
    consoleLabel: 'Bảng điều khiển',
    configTitle: '2. Điền thông tin kết nối',
    configHeader: 'Cài đặt',
    valueHeader: 'Giá trị',
    keyField: 'API Key / Token',
    keyValue: 'Khóa được tạo trong bảng điều khiển FishXCode',
    baseField: 'Base URL / Endpoint',
    modelField: 'Mô hình',
    modelValue: '(chọn trong danh sách mô hình)',
    anthropicNote: 'Client tương thích Anthropic dùng',
    openaiNote: 'Client tương thích OpenAI dùng',
    hintFullPrefix: 'Nếu client yêu cầu URL đầy đủ, hãy thêm',
    hintFullSuffix: ' vào URL gốc.',
    hintShortPrefix: 'Không thêm',
    hintShortSuffix: ' lần nữa.',
    verifyTitle: '3. Lưu và kiểm tra',
    verifySteps: ['Chọn model đã cấu hình hoặc model tùy chỉnh.', 'Gửi một prompt thử ngắn.', 'Phản hồi bình thường xác nhận cấu hình đã sẵn sàng.']
  },
  'zh-TW': {
    ...CLIENT_GUIDE_FLOW_COPY['zh-TW'],
    eyebrow: '用戶端接入',
    protocolSuffix: ' 協定 · 使用 FishXCode 統一金鑰',
    keyTitle: '一、準備 API Key',
    keyIntro: '先在 FishXCode 控制台建立 API Key，並完成儲值或確認可用額度。',
    consoleLabel: '控制台',
    configTitle: '二、填寫接入資訊',
    configHeader: '設定項',
    valueHeader: '填寫內容',
    keyField: 'API Key / Token',
    keyValue: 'FishXCode 控制台產生的金鑰',
    baseField: 'Base URL / Endpoint',
    modelField: '模型名稱',
    modelValue: '（可在模型清單中選擇）',
    anthropicNote: 'Anthropic 相容用戶端使用',
    openaiNote: 'OpenAI 相容用戶端使用',
    hintFullPrefix: '若用戶端要求完整網址，再按',
    hintFullSuffix: ' 等路徑補全。',
    hintShortPrefix: '不要重複追加',
    hintShortSuffix: '。',
    verifyTitle: '三、儲存並驗證',
    verifySteps: ['選擇剛設定的模型或自訂模型。', '傳送一段簡短測試提示詞。', '收到正常回應後即可開始正式使用。']
  },
};
