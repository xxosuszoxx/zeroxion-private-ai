
const $ = id => document.getElementById(id);

let step = 0;
let installedExe = '';

const steps = ['welcome', 'location', 'installing', 'done'];

async function loadDefaultFolder() {
  const folder = await window.zxInstaller.defaultFolder();

  if (!$('folder').value.trim()) {
    $('folder').value = folder;
  }
}

function show(n) {
  step = n;

  steps.forEach((id, i) => {
    $(id).classList.toggle('active', i === n);
  });

  $('back').classList.toggle('hidden', n === 0 || n >= 2);
  $('next').classList.toggle('hidden', n >= 2);
  $('finish').classList.toggle('hidden', n !== 3);

  $('next').textContent = n === 1 ? 'Install' : 'Continue';
}

$('min').addEventListener('click', () => {
  window.zxInstaller.minimize();
});

$('close').addEventListener('click', () => {
  window.zxInstaller.close();
});

$('next').addEventListener('click', async () => {
  if (step === 0) {
    show(1);

    try {
      await loadDefaultFolder();
    } catch (error) {
      $('err').textContent = error.message || String(error);
    }

    return;
  }

  if (step === 1) {
    const folder = $('folder').value.trim();

    if (!folder) {
      $('err').textContent = 'Choose an installation folder first.';
      return;
    }

    $('err').textContent = '';
    $('installErr').textContent = '';

    show(2);

    $('bar').style.width = '18%';
    $('status').textContent = 'Preparing installation…';

    try {
      $('status').textContent = 'Installing with the built-in Windows installer…';

      const result = await window.zxInstaller.install(folder);

      installedExe = result.exe;

      $('bar').classList.remove('indeterminate');
      $('bar').style.width = '100%';
      $('status').textContent = 'Installation completed.';

      setTimeout(() => show(3), 350);
    } catch (error) {
      $('installErr').textContent = error.message || String(error);
      $('status').textContent = 'Installation failed.';
      $('bar').classList.remove('indeterminate');
      $('bar').style.width = '0%';
      $('back').classList.remove('hidden');
    }
  }
});

$('browse').addEventListener('click', async () => {
  try {
    const folder = await window.zxInstaller.chooseFolder();

    if (folder) {
      $('folder').value = folder;
      $('err').textContent = '';
    }
  } catch (error) {
    $('err').textContent = error.message || String(error);
  }
});

$('back').addEventListener('click', () => {
  show(Math.max(0, step - 1));
});

$('finish').addEventListener('click', async () => {
  if (installedExe) {
    await window.zxInstaller.launch(installedExe);
  }

  window.zxInstaller.close();
});
