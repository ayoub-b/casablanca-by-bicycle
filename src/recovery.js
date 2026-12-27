// The city discards CPU copies of meshes and textures after upload.
// A restored context is empty. Restart only on the rider's request.
const words = {
  en: ['Ride paused', 'The browser interrupted 3D graphics. You can save a report before restarting. Nothing is sent automatically.', 'Save report', 'Restart ride'],
  fr: ['Balade en pause', 'Le navigateur a interrompu l’affichage 3D. Vous pouvez enregistrer un rapport avant de redémarrer. Aucun envoi automatique.', 'Enregistrer le rapport', 'Relancer la balade'],
  ar: ['توقفت الجولة', 'أوقف المتصفح عرض المشهد ثلاثي الأبعاد. يمكنك حفظ تقرير قبل إعادة التشغيل. لا يتم إرسال أي شيء تلقائياً.', 'حفظ التقرير', 'إعادة تشغيل الجولة']
};
const unfinished={
  en:['Ride interrupted','The last ride ended unexpectedly. You can save the report before loading the city again.', 'Load city'],
  fr:['Balade interrompue','La dernière balade s’est arrêtée sans se fermer normalement. Enregistrez le dernier rapport ou rechargez la ville.', 'Charger la ville'],
  ar:['انقطعت الجولة','توقفت الجولة السابقة بشكل مفاجئ. يمكنك حفظ التقرير الأخير أو تحميل المدينة من جديد.', 'تحميل المدينة']
};
const lighter={
  en:'Load city with lower memory use',
  fr:'Charger la ville en mode allégé',
  ar:'تحميل المدينة بوضع خفيف'
};
export function showRecovery(lang, download, restart, interrupted=false, light=false) {
  const copy=words[lang] || words.en;
  const [title,body,again]=interrupted ? unfinished[lang] || unfinished.en : [copy[0],copy[1],copy[3]];
  const dialog=document.createElement('dialog');
  dialog.id='recovery';
  dialog.setAttribute('role','alertdialog');
  dialog.setAttribute('aria-labelledby','recovery-title');
  dialog.setAttribute('aria-describedby','recovery-text');
  dialog.innerHTML='<h2 id="recovery-title"></h2><p id="recovery-text"></p><div><button id="save-report"></button><button id="restart-ride"></button></div>';
  dialog.querySelector('h2').textContent=title;
  dialog.querySelector('p').textContent=body;
  const [report,retry]=dialog.querySelectorAll('button');
  report.textContent=copy[2];
  report.onclick=download;
  retry.textContent=light ? lighter[lang] || lighter.en : again;
  retry.onclick=()=>{
    retry.disabled=true;
    if(interrupted){dialog.close?.();dialog.remove();document.getElementById('ui').inert=false;}
    restart();
  };
  dialog.oncancel=e=>e.preventDefault();
  document.body.append(dialog);
  if(dialog.showModal)dialog.showModal();
  else {
    document.getElementById('ui').inert=true;
    dialog.open=true;
    report.focus();
  }
}
