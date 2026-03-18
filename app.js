// ========== 数据存储 ==========
let cBeneficiaries = [];
let bBeneficiaries = [];
let beneficiaryLists = [
  { name: '测试名单', count: 2, team: '数字关爱平台测试1', operator: 'ᐊ(ˊᗜˋ)ᐅ', card: '书包券' }
];

let bCurrentStep = 1;
let bFormData = {};

// ========== 页面切换 ==========
function goToEntryPage() {
  document.getElementById('pageMain').classList.add('hidden');
  document.getElementById('pageEntry').classList.remove('hidden');
}

function goBackToMain() {
  document.getElementById('pageEntry').classList.add('hidden');
  document.getElementById('pageMain').classList.remove('hidden');
  updateMainTable();
}

// ========== Tab 切换 ==========
function switchTab(el) {
  document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
}

// ========== 受益人类型切换 ==========
function switchBeneficiaryType(type) {
  const items = document.querySelectorAll('.type-switch-item');
  items.forEach(i => i.classList.remove('active'));
  if (type === 'c') {
    items[0].classList.add('active');
    document.getElementById('cFilterArea').style.display = 'block';
    document.getElementById('cTableArea').style.display = 'block';
    document.getElementById('bFilterArea').style.display = 'none';
    document.getElementById('bTableArea').style.display = 'none';
    // C端模式下显示操作按钮、身份证明、关爱卡
    document.getElementById('cToolbarButtons').style.display = 'flex';
    document.getElementById('certSection').style.display = 'block';
    document.getElementById('cardSection').style.display = 'block';
  } else {
    items[1].classList.add('active');
    document.getElementById('cFilterArea').style.display = 'none';
    document.getElementById('cTableArea').style.display = 'none';
    document.getElementById('bFilterArea').style.display = 'block';
    document.getElementById('bTableArea').style.display = 'block';
    // B端模式下隐藏C端专有区域（操作按钮、身份证明），保留关爱卡
    document.getElementById('cToolbarButtons').style.display = 'none';
    document.getElementById('certSection').style.display = 'none';
    document.getElementById('cardSection').style.display = 'block';
  }
}

// ========== 字数计数 ==========
function updateCharCount() {
  const input = document.getElementById('listNameInput');
  document.getElementById('charCount').textContent = input.value.length + '/20';
}

// ========== 全选 ==========
function toggleAllCheck(el) { el.classList.toggle('checked'); }

// ========== 上传模拟 ==========
function simulateUpload() {
  const container = document.getElementById('uploadedFiles');
  const fileName = '受益人身份证明_' + Date.now().toString().slice(-6) + '.pdf';
  const div = document.createElement('div');
  div.className = 'uploaded-file';
  div.innerHTML = `<span>📄</span><span class="uploaded-file-name">${fileName}</span><span class="uploaded-file-remove" onclick="this.parentElement.remove()">✕</span>`;
  container.appendChild(div);
  showToast('文件上传成功');
}

function switchCertTab(el) {
  el.parentElement.querySelectorAll('.cert-upload-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
}

// ========== C端受益人 ==========
function openSingleEntry() {
  document.getElementById('cModal').classList.add('show');
}

function closeCModal() {
  document.getElementById('cModal').classList.remove('show');
  ['cName','cGender','cAge','cIdCard','cPhone','cArea','cTag','cProxy'].forEach(id => { document.getElementById(id).value = ''; });
}

function addCBeneficiary() {
  const name = document.getElementById('cName').value.trim();
  const gender = document.getElementById('cGender').value;
  const idCard = document.getElementById('cIdCard').value.trim();
  if (!name) { showToast('请输入受益人姓名', 'warning'); return; }
  if (!gender) { showToast('请选择性别', 'warning'); return; }
  if (!idCard) { showToast('请输入身份证号', 'warning'); return; }

  cBeneficiaries.push({
    name, gender,
    age: document.getElementById('cAge').value || '—',
    idCard,
    phone: document.getElementById('cPhone').value || '—',
    area: document.getElementById('cArea').value || '—',
    tag: document.getElementById('cTag').value || '—',
    proxy: document.getElementById('cProxy').value || '—'
  });
  renderCTable();
  closeCModal();
  showToast('C端受益人添加成功');
}

function renderCTable() {
  const body = document.getElementById('cBeneficiaryBody');
  const empty = document.getElementById('cEmptyState');
  const total = document.getElementById('cTotalText');
  if (cBeneficiaries.length === 0) {
    body.innerHTML = '';
    empty.style.display = 'block';
    total.textContent = '共 0 条数据';
    return;
  }
  empty.style.display = 'none';
  total.textContent = `共 ${cBeneficiaries.length} 条数据`;
  body.innerHTML = cBeneficiaries.map((b, i) => `
    <tr>
      <td><span class="custom-checkbox" onclick="this.classList.toggle('checked')"></span></td>
      <td>${b.name}</td><td>${b.gender}</td><td>${b.age}</td>
      <td>${maskIdCard(b.idCard)}</td><td>${b.phone}</td><td>${b.area}</td>
      <td>${b.tag !== '—' ? '<span class="c-tag">' + b.tag + '</span>' : '—'}</td>
      <td>${b.proxy}</td>
      <td><a class="action-link" onclick="removeCBeneficiary(${i})">删除</a></td>
    </tr>
  `).join('');
}

function removeCBeneficiary(i) {
  cBeneficiaries.splice(i, 1);
  renderCTable();
  showToast('已删除该受益人');
}

function maskIdCard(id) {
  return id.length >= 14 ? id.slice(0, 6) + '********' + id.slice(-4) : id;
}

// ========== B端受益人弹窗 ==========
function openBModal() {
  bCurrentStep = 1;
  bFormData = { orgName:'', orgType:'', industry:'', creditCode:'', location:'', licenseUploaded:false, certUploaded:false, receiverName:'', receiverIdCard:'', relation:'', receiverPhone:'', authEdit:false, authPublish:false, authFeedback:false };
  ['bOrgName','bOrgType','bIndustry','bCreditCode','bLocation','bReceiverName','bReceiverIdCard','bRelation','bReceiverPhone'].forEach(id => { document.getElementById(id).value = ''; });
  ['bLicenseFile','bCertFile','bExtraFile','bReceiverCertFile'].forEach(id => { document.getElementById(id).innerHTML = ''; });
  document.querySelectorAll('.auth-option').forEach(el => { el.classList.remove('selected'); el.querySelector('input[type="checkbox"]').checked = false; });
  updateBSteps();
  document.getElementById('bModal').classList.add('show');
}

function closeBModal() { document.getElementById('bModal').classList.remove('show'); }

function updateBSteps() {
  for (let i = 1; i <= 4; i++) {
    const step = document.getElementById('bStep' + i);
    const content = document.getElementById('bStepContent' + i);
    step.classList.remove('active', 'completed');
    if (i < bCurrentStep) step.classList.add('completed');
    else if (i === bCurrentStep) step.classList.add('active');
    content.style.display = i === bCurrentStep ? 'block' : 'none';
  }
  for (let i = 1; i <= 3; i++) {
    const conn = document.getElementById('bConn' + i);
    conn.classList.remove('active', 'completed');
    if (i < bCurrentStep) conn.classList.add('completed');
    else if (i === bCurrentStep) conn.classList.add('active');
  }
  document.getElementById('bModalPrevBtn').style.display = bCurrentStep > 1 ? 'inline-flex' : 'none';
  document.getElementById('bModalNextBtn').textContent = bCurrentStep === 4 ? '确认提交' : '下一步';
}

function bNextStep() {
  if (bCurrentStep === 1) {
    const orgName = document.getElementById('bOrgName').value.trim();
    const orgType = document.getElementById('bOrgType').value;
    const industry = document.getElementById('bIndustry').value;
    const creditCode = document.getElementById('bCreditCode').value.trim();
    const location = document.getElementById('bLocation').value.trim();
    if (!orgName) { showToast('请输入受益人主体名称', 'warning'); return; }
    if (!orgType) { showToast('请选择主体类型', 'warning'); return; }
    if (!industry) { showToast('请选择所属行业', 'warning'); return; }
    if (!creditCode) { showToast('请输入统一社会信用代码', 'warning'); return; }
    if (!location) { showToast('请输入地理位置', 'warning'); return; }
    bFormData.orgName = orgName;
    bFormData.orgType = orgType;
    bFormData.industry = industry;
    bFormData.creditCode = creditCode;
    bFormData.location = location;
    bCurrentStep = 2;
  } else if (bCurrentStep === 2) {
    if (!bFormData.licenseUploaded) { showToast('请上传营业执照', 'warning'); return; }
    if (!bFormData.certUploaded) { showToast('请上传B端证明文件', 'warning'); return; }
    bCurrentStep = 3;
  } else if (bCurrentStep === 3) {
    const name = document.getElementById('bReceiverName').value.trim();
    const idCard = document.getElementById('bReceiverIdCard').value.trim();
    const relation = document.getElementById('bRelation').value;
    if (!name) { showToast('请输入领取人姓名', 'warning'); return; }
    if (!idCard) { showToast('请输入领取人身份证号', 'warning'); return; }
    if (!relation) { showToast('请选择关联关系', 'warning'); return; }
    bFormData.receiverName = name;
    bFormData.receiverIdCard = idCard;
    bFormData.relation = relation;
    bFormData.receiverPhone = document.getElementById('bReceiverPhone').value || '';
    bCurrentStep = 4;
    updateBConfirmInfo();
  } else if (bCurrentStep === 4) {
    confirmBBeneficiary();
    return;
  }
  updateBSteps();
}

function bPrevStep() {
  if (bCurrentStep > 1) { bCurrentStep--; updateBSteps(); }
}

function simulateBUpload(type) {
  const nameMap = { license: '营业执照', cert: 'B端证明文件', extra: '补充材料', receiverCert: '领取人证明' };
  const idMap = { license: 'bLicenseFile', cert: 'bCertFile', extra: 'bExtraFile', receiverCert: 'bReceiverCertFile' };
  const container = document.getElementById(idMap[type]);
  const fileName = nameMap[type] + '_' + Date.now().toString().slice(-6) + '.pdf';
  const div = document.createElement('div');
  div.className = 'uploaded-file';
  div.innerHTML = `<span>📄</span><span class="uploaded-file-name">${fileName}</span><span class="uploaded-file-remove" onclick="removeBFile(this, '${type}')">✕</span>`;
  container.appendChild(div);
  if (type === 'license') bFormData.licenseUploaded = true;
  if (type === 'cert') bFormData.certUploaded = true;
  showToast('文件上传成功');
}

function removeBFile(el, type) {
  el.parentElement.remove();
  if (type === 'license') bFormData.licenseUploaded = false;
  if (type === 'cert') bFormData.certUploaded = false;
}

function toggleAuth(el, type) {
  const cb = el.querySelector('input[type="checkbox"]');
  cb.checked = !cb.checked;
  el.classList.toggle('selected', cb.checked);
  bFormData['auth' + type.charAt(0).toUpperCase() + type.slice(1)] = cb.checked;
}

function updateBConfirmInfo() {
  document.getElementById('bConfirmOrgName').textContent = bFormData.orgName;
  document.getElementById('bConfirmOrgNameVal').textContent = bFormData.orgName;
  document.getElementById('bConfirmOrgTypeVal').textContent = bFormData.orgType;
  document.getElementById('bConfirmIndustryVal').textContent = bFormData.industry;
  document.getElementById('bConfirmCreditVal').textContent = bFormData.creditCode;
  document.getElementById('bConfirmLocationVal').textContent = bFormData.location;
  document.getElementById('bConfirmCertVal').textContent = '已上传';
  document.getElementById('bConfirmReceiverVal').textContent = bFormData.receiverName;
  document.getElementById('bConfirmIdCardVal').textContent = maskIdCard(bFormData.receiverIdCard);
  document.getElementById('bConfirmRelationVal').textContent = bFormData.relation;
  const auths = [];
  if (bFormData.authEdit) auths.push('编辑关爱主页');
  if (bFormData.authPublish) auths.push('发布动态');
  if (bFormData.authFeedback) auths.push('管理反馈');
  document.getElementById('bConfirmAuthVal').textContent = auths.length > 0 ? auths.join('、') : '无';
}

function confirmBBeneficiary() {
  bBeneficiaries.push({
    orgName: bFormData.orgName,
    orgType: bFormData.orgType,
    industry: bFormData.industry,
    receiverName: bFormData.receiverName,
    receiverIdCard: bFormData.receiverIdCard,
    relation: bFormData.relation,
    creditCode: bFormData.creditCode,
    location: bFormData.location,
    authStatus: (bFormData.authEdit || bFormData.authPublish || bFormData.authFeedback) ? '已授权' : '未授权'
  });
  renderBTable();
  closeBModal();
  showToast('B端受益人添加成功！');
}

function renderBTable() {
  const body = document.getElementById('bBeneficiaryBody');
  const empty = document.getElementById('bEmptyState');
  const total = document.getElementById('bTotalText');
  if (bBeneficiaries.length === 0) {
    body.innerHTML = '';
    empty.style.display = 'block';
    total.textContent = '共 0 条数据';
    return;
  }
  empty.style.display = 'none';
  total.textContent = `共 ${bBeneficiaries.length} 条数据`;
  body.innerHTML = bBeneficiaries.map((b, i) => `
    <tr>
      <td><span class="custom-checkbox" onclick="this.classList.toggle('checked')"></span></td>
      <td><span class="b-tag">B端</span> ${b.orgName}</td>
      <td>${b.orgType}</td><td>${b.industry}</td>
      <td>${b.receiverName}</td><td>${maskIdCard(b.receiverIdCard)}</td>
      <td>${b.relation}</td>
      <td><span style="color:${b.authStatus === '已授权' ? '#52c41a' : '#999'}">${b.authStatus}</span></td>
      <td>
        <a class="action-link" onclick="viewBDetail(${i})">查看</a>
        <a class="action-link" onclick="removeBBeneficiary(${i})" style="color:#ff4d4f">删除</a>
      </td>
    </tr>
  `).join('');
}

function viewBDetail(i) {
  const b = bBeneficiaries[i];
  alert(`【B端受益人详情】\n\n主体名称: ${b.orgName}\n主体类型: ${b.orgType}\n所属行业: ${b.industry}\n统一社会信用代码: ${b.creditCode}\n地理位置: ${b.location}\n\n领取人: ${b.receiverName}\n身份证号: ${b.receiverIdCard}\n关联关系: ${b.relation}\n授权状态: ${b.authStatus}`);
}

function removeBBeneficiary(i) {
  bBeneficiaries.splice(i, 1);
  renderBTable();
  showToast('已删除该B端受益人');
}

// ========== 保存名单 ==========
function saveList() {
  const name = document.getElementById('listNameInput').value.trim();
  if (!name) { showToast('请填写受益人名单名称', 'warning'); return; }
  const totalCount = cBeneficiaries.length + bBeneficiaries.length;
  if (totalCount === 0) { showToast('请至少添加一个受益人', 'warning'); return; }

  beneficiaryLists.push({
    name, count: totalCount, team: '数字关爱平台测试1',
    operator: '团队管理员', card: '书包券'
  });

  // 重置
  cBeneficiaries = [];
  bBeneficiaries = [];
  document.getElementById('listNameInput').value = '';
  updateCharCount();
  renderCTable();
  renderBTable();

  showToast('受益人名单保存成功！');
  setTimeout(() => goBackToMain(), 800);
}

function updateMainTable() {
  const body = document.getElementById('beneficiaryListBody');
  const total = document.getElementById('mainTotalText');
  total.textContent = `共 ${beneficiaryLists.length} 条数据`;
  body.innerHTML = beneficiaryLists.map(l => `
    <tr>
      <td>${l.name}</td><td>${l.count}人</td><td>${l.team}</td>
      <td>${l.operator}</td><td>${l.card}</td>
      <td>
        <a class="action-link">编辑</a>
        <a class="action-link">查看详情</a>
        <a class="action-link">导出名单</a>
        <a class="action-link">下载个人码</a>
      </td>
    </tr>
  `).join('');
}

// ========== Toast ==========
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  const icon = toast.querySelector('.toast-icon');
  const text = document.getElementById('toastText');
  text.textContent = message;
  if (type === 'warning') { icon.textContent = '⚠'; icon.style.color = '#faad14'; }
  else { icon.textContent = '✓'; icon.style.color = '#52c41a'; }
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}
