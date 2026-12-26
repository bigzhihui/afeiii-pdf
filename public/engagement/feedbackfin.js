/* Feedback Fin adaptation for afeiii. Based on buildship-ai/feedbackfin (Apache-2.0).
 * Changes: native accessible dialog, localized UI, strict payload allowlist, real HTTP
 * acknowledgement, timeout/idempotence, optional anonymous operation counts.
 * Upstream: https://github.com/buildship-ai/feedbackfin ; see LICENSE.txt. */
(() => {
  'use strict';
  if (window.feedbackfin || !document.body) return;
  const sites = {
    'afeiii.com': 'portal',
    'tools.afeiii.com': 'tools',
    'pdf.afeiii.com': 'pdf',
    'convert.afeiii.com': 'convert',
    'resume.afeiii.com': 'resume',
    'check.afeiii.com': 'check',
  };
  const site = sites[location.hostname];
  if (!site || location.pathname.startsWith('/search-admin')) return;
  const messages = {
    zh: {
      title: '反馈问题',
      close: '关闭反馈',
      note: '只发送你在此表单填写的内容及工具名称。请勿填写密码、令牌、简历或文件原文。',
      issue: '功能问题',
      idea: '改进建议',
      other: '其他反馈',
      kind: '反馈类型',
      message: '问题描述（必填）',
      placeholder: '操作到哪一步遇到了什么问题？请填写 5–2000 字。',
      contact: '联系邮箱（可选，用于回复）',
      honey: '请留空',
      submit: '发送反馈',
      email: '也可发送邮件',
      preference:
        '允许匿名操作统计（仅本站，记录进入、开始、成功、失败和触发下载，不含输入内容）',
      blocked: ' 浏览器已启用 DNT 或 GPC，统计已关闭。',
      noStorage: ' 无法保存偏好，本页不发送操作统计。',
      length: '问题描述请填写 5–2000 个字符。',
      invalidEmail:
        '请填写完整邮箱，例如 name@example.com，最多 120 个字符。也可以留空。',
      rejected: '反馈未被接收，请检查问题描述和邮箱。内容已保留。',
      limited: '发送过于频繁，请稍后再试。内容已保留。',
      sending: '发送中…',
      mismatch: '接收确认不匹配，请重试。',
      received: '已收到反馈，感谢帮助我们改进。',
      timeout: '接收确认超时，内容已保留；可安全重试。',
      unconfirmed: '发送未确认，内容已保留。请稍后重试或发送邮件。',
      privacy: '隐私说明',
      unavailable: '暂时无法接收，请稍后重试。',
    },
    en: {
      title: 'Report an issue',
      close: 'Close feedback',
      note: 'Only the text you enter here and the tool name are sent. Do not include passwords, tokens, resumes or file contents.',
      issue: 'Tool issue',
      idea: 'Suggestion',
      other: 'Other feedback',
      kind: 'Feedback type',
      message: 'Description (required)',
      placeholder:
        'What were you doing and what went wrong? Enter 5–2000 characters.',
      contact: 'Email (optional, for a reply)',
      honey: 'Leave blank',
      submit: 'Send feedback',
      email: 'Or email us',
      preference:
        'Allow anonymous counts on this site only (page entry, start, success, failure and download requests). No input content is sent.',
      blocked: ' DNT or GPC is active. Counts are off.',
      noStorage:
        ' This preference cannot be saved. Counts are off on this page.',
      length: 'Enter a description of 5–2000 characters.',
      invalidEmail:
        'Enter an email address such as name@example.com (up to 120 characters), or leave it blank.',
      rejected:
        'Feedback was not accepted. Check your description and email. Your text is kept.',
      limited: 'Too many submissions. Your text is kept. Try again later.',
      sending: 'Sending…',
      mismatch: 'Receipt confirmation did not match. Please retry.',
      received: 'Feedback received. Thank you for helping us improve.',
      timeout:
        'Receipt confirmation timed out. Your text is kept; you can safely retry.',
      unconfirmed:
        'Sending was not confirmed. Your text is kept. Retry later or email us.',
      privacy: 'Privacy information',
      unavailable: 'Unable to receive feedback. Please retry later.',
    },
    ar: {
      title: 'الإبلاغ عن مشكلة',
      close: 'إغلاق الملاحظات',
      note: 'يُرسل فقط النص الذي تكتبه في هذا النموذج واسم الأداة. لا تُدخل كلمات مرور أو رموز وصول أو سيرًا ذاتية أو محتوى ملفات.',
      issue: 'مشكلة في الأداة',
      idea: 'اقتراح للتحسين',
      other: 'ملاحظات أخرى',
      kind: 'نوع الملاحظات',
      message: 'وصف المشكلة (مطلوب)',
      placeholder:
        'ماذا كنت تفعل وما المشكلة التي واجهتها؟ أدخل من 5 إلى 2000 حرف.',
      contact: 'البريد الإلكتروني (اختياري للرد)',
      honey: 'اتركه فارغًا',
      submit: 'إرسال الملاحظات',
      email: 'أو راسلنا بالبريد',
      preference:
        'السماح بإحصاءات مجهولة لهذا الموقع فقط (دخول الصفحة والبدء والنجاح والفشل وطلب التنزيل، دون محتوى المدخلات).',
      blocked: ' أوقف المتصفح الإحصاءات عبر DNT أو GPC.',
      noStorage: ' تعذر حفظ التفضيل. الإحصاءات متوقفة في هذه الصفحة.',
      length: 'اكتب وصفًا يتراوح طوله بين 5 و2000 حرف.',
      invalidEmail:
        'أدخل عنوان البريد الإلكتروني كاملًا مثل name@example.com بما لا يتجاوز 120 حرفًا، أو اترك الحقل فارغًا.',
      rejected:
        'لم تُقبل الملاحظات. تحقّق من الوصف والبريد الإلكتروني. احتفظنا بالنص.',
      limited: 'أرسلت ملاحظات كثيرة. احتفظنا بالنص. حاول لاحقًا.',
      sending: 'جارٍ الإرسال…',
      mismatch: 'تأكيد الاستلام غير مطابق. يُرجى المحاولة مجددًا.',
      received: 'تم استلام ملاحظاتك. شكرًا لمساعدتنا على التحسين.',
      timeout:
        'انتهت مهلة تأكيد الاستلام. تم الاحتفاظ بالنص ويمكنك إعادة المحاولة بأمان.',
      unconfirmed:
        'لم يتأكد الإرسال. تم الاحتفاظ بالنص. حاول لاحقًا أو راسلنا بالبريد.',
      privacy: 'معلومات الخصوصية',
      unavailable: 'تعذر استلام الملاحظات. حاول لاحقًا.',
    },
  };
  const language = document.documentElement.lang.split('-')[0].toLowerCase();
  const locale =
    site !== 'pdf' || language === 'zh'
      ? 'zh'
      : language === 'ar'
        ? 'ar'
        : 'en';
  const copy = messages[locale];
  const policy =
    site === 'pdf'
      ? locale === 'en'
        ? '/privacy'
        : '/' + locale + '/privacy'
      : 'https://afeiii.com/privacy/';
  const endpoint = 'https://afeiii.com/engagement/v1/';
  const phases = new Set(['entry', 'start', 'success', 'failure', 'download']);
  const preferenceKey = 'afeiii-anonymous-usage';
  const privacy = () =>
    navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  let storageBlocked = false;
  let catalog;
  let loading;
  let dialog;
  let visit;
  const operations = new Map();
  const pending = [];

  // Read the current origin's preference at send time, even in a background tab.
  function allowed() {
    if (privacy() || storageBlocked) return false;
    try {
      return localStorage.getItem(preferenceKey) === 'yes';
    } catch {
      storageBlocked = true;
      return false;
    }
  }
  function refreshPreference(event) {
    const enabled = allowed();
    // A later opt-in must not revive work queued before withdrawal.
    if (!enabled || (event?.type === 'storage' && event.newValue !== 'yes')) {
      if (!catalog && visit) visit.counted = false;
      operations.clear();
      pending.length = 0;
    }
    const control = dialog?.querySelector('.feedbackfin-preference input');
    if (!control) return;
    control.checked = enabled;
    control.disabled = privacy() || storageBlocked;
    control.nextElementSibling.textContent =
      copy.preference +
      (privacy() ? copy.blocked : storageBlocked ? copy.noStorage : '');
  }
  function setPreference(event) {
    const enabled = event.currentTarget.checked && !privacy();
    try {
      localStorage.setItem(preferenceKey, enabled ? 'yes' : 'no');
    } catch {
      storageBlocked = true;
      if (!enabled) {
        try {
          localStorage.removeItem(preferenceKey);
        } catch {
          /* Storage disabled. */
        }
      }
    }
    refreshPreference();
    if (enabled) entry(true);
  }

  // Share a single request. A later visit, operation or submission can retry a failed load.
  function loadCatalog() {
    if (catalog) return Promise.resolve();
    if (!loading) {
      loading = fetch('/engagement/catalog.json', {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(12000),
      })
        .then(async (response) => {
          if (!response.ok) throw Error(copy.unavailable);
          const value = await response.json();
          if (!value?.[site]?.home) throw Error(copy.unavailable);
          catalog = value;
          for (const item of pending.splice(0)) usage(item);
        })
        .finally(() => {
          loading = undefined;
        });
    }
    return loading;
  }
  function toolAtPath(key = pageKey()) {
    // Only the public tools and PDF hooks infer their operation key from the page.
    if (!catalog) return site === 'tools' || site === 'pdf' ? key : undefined;
    return key && Object.hasOwn(catalog[site], key) ? key : 'other';
  }
  function pageKey() {
    const path = location.pathname.replace(/\/$/, '');
    if (!path) return 'home';
    const [first, second, ...rest] = path.slice(1).split('/');
    let key = first;
    if (site === 'portal') {
      const info = ['about', 'privacy', 'terms', 'guides'];
      if (second === undefined) return info.includes(first) ? first : '';
      if (first !== 'guides' || rest.length || info.includes(second)) return '';
      key = second;
    } else if (site === 'pdf') {
      const localized = first === document.documentElement.lang;
      if (rest.length || (second !== undefined && !localized)) return '';
      if (localized && !second) return 'home';
      key = (second || first).replace(/\.html$/, '');
      if (key === 'index') return 'home';
    } else if (site === 'check') {
      // Results may identify their check, never the target in the rest of the path.
      if (first === 'check') return 'scan';
      if (first === 'scan') return '';
    } else if (
      second !== undefined ||
      (site === 'resume' && !['ats-checker', 'privacy'].includes(first))
    )
      return '';
    return /^[a-z0-9-]{1,80}$/.test(key) && key !== 'home' ? key : '';
  }
  async function post(channel, payload) {
    const response = await fetch(endpoint + channel, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok)
      throw Object.assign(Error(copy.unavailable), { status: response.status });
    const result = await response.json();
    if (result.received !== true) throw Error(copy.unavailable);
    return result;
  }
  function usage(detail) {
    if (!detail || !phases.has(detail.phase) || !allowed()) return false;
    const { id, phase } = detail;
    if (
      typeof id !== 'string' ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(id)
    )
      return false;
    // Keep an asynchronous result with the tool that started it, even after navigation.
    const prior = operations.get(id);
    const tool = prior?.tool ?? detail.tool ?? toolAtPath();
    if (
      typeof tool !== 'string' ||
      tool === 'other' ||
      (site === 'resume' && tool === 'privacy')
    )
      return false;
    // Capture only the operation ID, phase and page key at the time of consent.
    // A failed request leaves the bounded queue in memory until the next action.
    if (!catalog) {
      if (!/^[a-z0-9-]{1,80}$/.test(tool)) return false;
      if (!loading) void loadCatalog().catch(() => {});
      if (pending.length >= 500) return false;
      pending.push({ id, phase, tool });
      return true;
    }
    if (!Object.hasOwn(catalog[site], tool)) return false;
    if (phase !== 'entry') {
      const terminal = phase === 'success' || phase === 'failure';
      if (terminal && !prior?.phases.has('start')) return false;
      const operation = prior || { tool, phases: new Set() };
      const key = terminal ? 'finished' : phase;
      if (operation.phases.has(key)) return false;
      operation.phases.add(key);
      operations.set(id, operation);
      if (operations.size > 500)
        operations.delete(operations.keys().next().value);
    }
    // Never forward the event itself, a path, a filename or input content.
    void post('events', { id, site, tool, phase }).catch(() => {});
    return true;
  }
  function entry(optIn = false) {
    if (!crypto.randomUUID) return;
    const path = location.pathname.replace(/\/$/, '');
    // Crossing a private route ends the previous visit without counting the workspace.
    if (
      (site === 'resume' && path) ||
      (site === 'check' &&
        (path === '/check' || path.slice(1).includes('/'))) ||
      (site === 'convert' && /^\/(convert|settings|debug)(\/|$)/.test(path))
    ) {
      visit = undefined;
      return;
    }
    const tool = pageKey();
    if (tool !== visit?.tool) visit = { tool, counted: false };
    else if (!optIn || visit.counted) return;
    // Even when consent is off, remember this visit so a later router notification
    // cannot replay it. An explicit opt-in in this tab may count the current page.
    if (tool)
      visit.counted = usage({ id: crypto.randomUUID(), phase: 'entry', tool });
  }
  function node(tag, text, props = {}) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    Object.assign(el, props);
    return el;
  }
  function validContact(value) {
    if (!value) return true;
    if ([...value].length > 120 || /[\s<>]/.test(value)) return false;
    const parts = value.split('@');
    return (
      parts.length === 2 &&
      parts[1].includes('.') &&
      parts.every((part) => part.split('.').every(Boolean))
    );
  }
  function buildDialog() {
    dialog = node('dialog', '', {
      id: 'feedbackfin-dialog',
      className: 'feedbackfin-dialog',
    });
    dialog.setAttribute('aria-labelledby', 'feedbackfin-title');
    const heading = node('div', '', { className: 'feedbackfin-heading' });
    heading.append(node('h2', copy.title, { id: 'feedbackfin-title' }));
    const close = node('button', '×', {
      type: 'button',
      className: 'feedbackfin-close',
    });
    close.setAttribute('aria-label', copy.close);
    close.addEventListener('click', () => dialog.close());
    heading.append(close);
    const hint = node('p', copy.note, { className: 'feedbackfin-note' });
    const form = node('form');
    form.noValidate = true;
    const label = (text, input) => {
      const item = node('label', text, { className: 'feedbackfin-field' });
      item.append(input);
      form.append(item);
      return input;
    };
    const kind = node('select', '', { name: 'kind' });
    for (const [value, title] of [
      ['issue', copy.issue],
      ['idea', copy.idea],
      ['other', copy.other],
    ])
      kind.append(node('option', title, { value }));
    label(copy.kind, kind);
    const message = label(
      copy.message,
      node('textarea', '', {
        name: 'message',
        required: true,
        rows: 5,
        placeholder: copy.placeholder,
      })
    );
    const contact = label(
      copy.contact,
      node('input', '', {
        name: 'contact',
        type: 'email',
        autoComplete: 'email',
      })
    );
    const honey = label(
      copy.honey,
      node('input', '', {
        name: 'website',
        type: 'text',
        tabIndex: -1,
        autoComplete: 'off',
      })
    );
    honey.parentElement.hidden = true;
    const status = node('p', '', { className: 'feedbackfin-status' });
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const submit = node('button', copy.submit, {
      type: 'submit',
      className: 'feedbackfin-submit',
    });
    const controls = node('div', '', { className: 'feedbackfin-actions' });
    controls.append(
      submit,
      node('a', copy.email, { href: 'mailto:support@afeiii.com' })
    );
    form.append(status, controls);
    const preference = node('label', '', {
      className: 'feedbackfin-preference',
    });
    const checkbox = node('input', '', { type: 'checkbox' });
    preference.append(checkbox, node('span', copy.preference));
    checkbox.addEventListener('change', setPreference);
    let attempt;
    let busy = false;
    form.addEventListener('input', () => {
      status.textContent = '';
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (busy) return;
      // JS length and HTML maxlength count UTF-16 units. The receiver counts code points.
      const text = message.value.trim();
      const email = contact.value.trim();
      const size = [...text].length;
      if (size < 5 || size > 2000) {
        status.textContent = copy.length;
        message.focus();
        return;
      }
      if (!validContact(email)) {
        status.textContent = copy.invalidEmail;
        contact.focus();
        return;
      }
      busy = true;
      message.readOnly = contact.readOnly = true;
      kind.disabled = true;
      submit.disabled = true;
      submit.textContent = copy.sending;
      status.textContent = '';
      try {
        const fields = {
          site,
          kind: kind.value,
          message: text,
          contact: email,
          website: honey.value,
        };
        const snapshot = JSON.stringify(fields);
        // Bind the first click and any unchanged retries to the same page and ID.
        if (attempt?.snapshot !== snapshot) {
          attempt = { snapshot, id: crypto.randomUUID(), key: pageKey() };
        }
        await loadCatalog();
        const result = await post('feedback', {
          ...fields,
          tool: toolAtPath(attempt.key),
          id: attempt.id,
        });
        if (result.id !== attempt.id) throw Error(copy.mismatch);
        status.textContent = copy.received;
        form.reset();
        attempt = undefined;
      } catch (error) {
        if (error.status === 400 || error.status === 413)
          status.textContent = copy.rejected;
        else if (error.status === 429) status.textContent = copy.limited;
        else
          status.textContent =
            error.name === 'TimeoutError' ? copy.timeout : copy.unconfirmed;
      } finally {
        busy = false;
        message.readOnly = contact.readOnly = false;
        kind.disabled = false;
        submit.disabled = false;
        submit.textContent = copy.submit;
      }
    });
    dialog.append(
      heading,
      hint,
      form,
      preference,
      node('a', copy.privacy, {
        href: policy,
        target: '_blank',
        rel: 'noopener noreferrer',
      })
    );
  }
  window.feedbackfin = {
    open() {
      if (!dialog) buildDialog();
      // Astro swaps the body. Retain the form and its retry ID in memory only.
      if (!dialog.isConnected) {
        if (dialog.open) dialog.close();
        document.body.append(dialog);
      }
      refreshPreference();
      if (!dialog.open) dialog.showModal();
    },
    close() {
      dialog?.close();
    },
  };
  window.addEventListener('storage', (event) => {
    if (event.key === preferenceKey || event.key === null)
      refreshPreference(event);
  });
  window.addEventListener('pageshow', (event) => {
    refreshPreference();
    if (event.persisted) {
      visit = undefined;
      entry();
    }
  });
  window.addEventListener('focus', refreshPreference);
  document.addEventListener('afeiii:usage', (event) => {
    if (event.detail?.phase === 'entry') entry();
    else usage(event.detail);
  });
  document.addEventListener('click', (event) => {
    if (
      event.target instanceof Element &&
      event.target.closest('[data-feedbackfin-button]')
    ) {
      event.preventDefault();
      window.feedbackfin.open();
    }
  });
  const trigger = node('button', copy.title, {
    type: 'button',
    className: 'feedbackfin-trigger',
  });
  trigger.dataset.feedbackfinButton = '';
  trigger.setAttribute('aria-haspopup', 'dialog');
  document.body.append(trigger);
  if (site === 'check') {
    // Astro replaces the body but retains the document and this script.
    document.addEventListener('astro:page-load', () => {
      if (!trigger.isConnected) document.body.append(trigger);
      entry();
    });
  }
  entry();
  void loadCatalog().catch(() => {
    /* The user can still change consent. */
  });
})();
