import { expect, test } from '@playwright/test';

const STORAGE_KEY = 'taskbrief.tasks.v1';

function taskRows(page) {
  return page.locator('.task-row');
}

function taskRowById(page, id) {
  return page
    .locator('.task-row')
    .filter({ has: page.locator('.task-row__id', { hasText: id }) });
}

function statValue(page, label) {
  return page
    .locator('.stat-card')
    .filter({ hasText: label })
    .locator('.stat-card__value');
}

async function readStoredTasks(page) {
  return page.evaluate((key) => {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }, STORAGE_KEY);
}

async function openCreateDialog(page) {
  await page.getByRole('button', { name: 'Nouvelle tâche', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Nouvelle tâche', exact: true });
  await expect(dialog).toBeVisible();
  return dialog;
}

async function openDeleteDialog(page, id) {
  await page
    .getByRole('button', { name: `Supprimer la tâche ${id}`, exact: true })
    .click();
  const dialog = page.getByRole('alertdialog', {
    name: 'Supprimer la tâche',
    exact: true,
  });
  await expect(dialog).toBeVisible();
  return dialog;
}

test.describe('tableau de bord', () => {
  test('affiche les indicateurs et les 12 tâches triées par échéance', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { level: 1, name: 'Bonjour Luc,' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Toutes les tâches' }),
    ).toBeVisible();
    await expect(taskRows(page)).toHaveCount(12);

    await expect(statValue(page, 'Tâches au total')).toHaveText('12');
    await expect(statValue(page, 'Tâches terminées')).toHaveText('3');
    await expect(statValue(page, 'Tâches en cours')).toHaveText('2');
    await expect(statValue(page, 'Tâches en retard')).toHaveText('2');

    const myTasks = page.locator('.sidebar__link').filter({ hasText: 'Mes tâches' });
    await expect(myTasks.locator('.sidebar__count')).toHaveText('3');

    await expect(page.locator('.task-row__id').first()).toHaveText('T-012');
    await expect(page.locator('.task-row__id').last()).toHaveText('T-008');
    await expect(page.locator('.tasks__summary')).toContainText(
      '12 tâches affichées sur 12',
    );
  });

  test('crée une tâche, met à jour les compteurs et la persiste', async ({ page }) => {
    await page.goto('/');
    const dialog = await openCreateDialog(page);

    await expect(dialog.getByLabel('Titre de la tâche')).toBeFocused();
    await dialog.getByLabel('Titre de la tâche').fill('Préparer la démonstration');
    await dialog
      .getByLabel(/^Description/)
      .fill('Vérifier le parcours complet avant la revue de sprint.');
    await dialog.getByLabel('Responsable', { exact: true }).selectOption({
      label: 'Sarah M.',
    });
    await dialog.getByLabel("Date d'échéance", { exact: true }).fill('2026-12-24');
    await dialog.getByLabel('Priorité', { exact: true }).selectOption('haute');
    await dialog.getByLabel('Statut initial', { exact: true }).selectOption('en_cours');
    await dialog.getByRole('button', { name: 'Créer la tâche' }).click();

    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(
      page.getByRole('heading', { name: 'Préparer la démonstration' }),
    ).toBeVisible();
    await expect(taskRows(page)).toHaveCount(13);
    await expect(statValue(page, 'Tâches au total')).toHaveText('13');
    await expect(statValue(page, 'Tâches en cours')).toHaveText('3');

    await expect
      .poll(async () => (await readStoredTasks(page))?.length ?? 0)
      .toBe(13);
    const stored = await readStoredTasks(page);
    expect(stored.find((task) => task.title === 'Préparer la démonstration')).toMatchObject({
      id: 'T-013',
      assigneeId: 'm2',
      dueDate: '2026-12-24',
      priority: 'haute',
      status: 'en_cours',
    });

    await page.reload();
    await expect(
      page.getByRole('heading', { name: 'Préparer la démonstration' }),
    ).toBeVisible();
    await expect(taskRows(page)).toHaveCount(13);
    await expect(statValue(page, 'Tâches au total')).toHaveText('13');
  });

  test('refuse une tâche sans titre et efface l’erreur à la saisie', async ({ page }) => {
    await page.goto('/');
    const dialog = await openCreateDialog(page);

    await dialog.getByRole('button', { name: 'Créer la tâche' }).click();

    await expect(dialog.getByRole('alert')).toHaveText('Le titre est obligatoire.');
    await expect(dialog.getByLabel('Titre de la tâche')).toBeFocused();
    await expect(dialog.getByLabel('Titre de la tâche')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await expect(page.getByRole('dialog')).toBeVisible();

    await dialog.getByLabel('Titre de la tâche').fill('Tâche finalement valide');
    await expect(dialog.getByRole('alert')).toHaveCount(0);

    await dialog.getByRole('button', { name: 'Annuler' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(taskRows(page)).toHaveCount(12);
  });

  test('modifie une tâche, recalcule les statistiques et persiste le changement', async ({
    page,
  }) => {
    await page.goto('/');

    await page
      .getByRole('button', { name: 'Modifier la tâche T-001', exact: true })
      .click();
    const dialog = page.getByRole('dialog', {
      name: 'Modifier la tâche',
      exact: true,
    });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel('Titre de la tâche')).toHaveValue(
      'Finaliser la navigation latérale',
    );

    await dialog
      .getByLabel('Titre de la tâche')
      .fill('Finaliser la navigation latérale (v2)');
    await dialog.getByLabel('Priorité', { exact: true }).selectOption('urgente');
    await dialog.getByLabel('Statut', { exact: true }).selectOption('terminee');
    await dialog
      .getByRole('button', { name: 'Enregistrer les modifications' })
      .click();

    await expect(
      page.getByRole('heading', { name: 'Finaliser la navigation latérale (v2)' }),
    ).toBeVisible();
    const updatedRow = taskRowById(page, 'T-001');
    await expect(updatedRow).toContainText('Urgente');
    await expect(updatedRow).toContainText('Terminée');
    await expect(statValue(page, 'Tâches terminées')).toHaveText('4');
    await expect(statValue(page, 'Tâches en cours')).toHaveText('1');

    await expect
      .poll(async () => (await readStoredTasks(page))?.find((task) => task.id === 'T-001'))
      .toMatchObject({ status: 'terminee', priority: 'urgente' });

    await page.reload();
    await expect(
      page.getByRole('heading', { name: 'Finaliser la navigation latérale (v2)' }),
    ).toBeVisible();
    await expect(statValue(page, 'Tâches terminées')).toHaveText('4');
  });

  test('annule ou confirme une suppression puis la persiste', async ({ page }) => {
    await page.goto('/');

    let dialog = await openDeleteDialog(page, 'T-002');
    await expect(dialog).toContainText('T-002');
    await dialog.getByRole('button', { name: 'Annuler' }).click();
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(taskRowById(page, 'T-002')).toHaveCount(1);

    dialog = await openDeleteDialog(page, 'T-002');
    await dialog
      .getByRole('button', { name: 'Supprimer la tâche', exact: true })
      .click();

    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(taskRowById(page, 'T-002')).toHaveCount(0);
    await expect(taskRows(page)).toHaveCount(11);
    await expect(statValue(page, 'Tâches au total')).toHaveText('11');
    await expect(statValue(page, 'Tâches en retard')).toHaveText('1');

    await expect
      .poll(async () => (await readStoredTasks(page))?.length ?? 0)
      .toBe(11);
    await page.reload();
    await expect(taskRowById(page, 'T-002')).toHaveCount(0);
    await expect(statValue(page, 'Tâches au total')).toHaveText('11');
  });

  test('filtre par texte, statut et priorité, puis affiche l’état vide', async ({ page }) => {
    await page.goto('/');

    const search = page.getByLabel('Filtrer les tâches par texte');
    const statusGroup = page.getByRole('group', { name: 'Filtrer par statut' });

    await search.fill('PostgreSQL');
    await expect(taskRows(page)).toHaveCount(1);
    await expect(page.locator('.task-row__id')).toHaveText(['T-002']);

    await search.fill('');
    await statusGroup.getByRole('button', { name: /^En retard/ }).click();
    await expect(taskRows(page)).toHaveCount(2);
    await expect(page.locator('.task-row__id')).toHaveText(['T-002', 'T-004']);

    await page.getByLabel('Filtrer par priorité').selectOption('urgente');
    await expect(taskRows(page)).toHaveCount(1);
    await expect(page.locator('.task-row__id')).toHaveText(['T-002']);

    await statusGroup.getByRole('button', { name: /^Toutes/ }).click();
    await page.getByLabel('Filtrer par priorité').selectOption('toutes');
    await expect(taskRows(page)).toHaveCount(12);

    await search.fill('introuvable');
    await expect(
      page.getByText('Aucune tâche ne correspond à ces filtres'),
    ).toBeVisible();
    await expect(page.locator('.tasks__summary')).toContainText(
      '0 tâche affichée sur 12',
    );
  });
});

test.describe('accessibilité', () => {
  test('maintient le focus dans la fenêtre et le restitue à la fermeture', async ({
    page,
  }) => {
    await page.goto('/');

    const trigger = page.getByRole('button', { name: 'Nouvelle tâche', exact: true });
    await trigger.focus();
    await trigger.click();

    const dialog = page.getByRole('dialog', { name: 'Nouvelle tâche', exact: true });
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(dialog).toHaveAttribute('aria-describedby', 'task-modal-description');
    await expect(dialog.getByLabel('Titre de la tâche')).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('hidden');

    const closeButton = page.getByRole('button', { name: 'Fermer la fenêtre' });
    const submitButton = page.getByRole('button', { name: 'Créer la tâche' });

    await page.keyboard.press('Shift+Tab');
    await expect(closeButton).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(submitButton).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(closeButton).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe('');
  });

  test('gère le focus de la confirmation de suppression', async ({ page }) => {
    await page.goto('/');

    const deleteButton = page.getByRole('button', {
      name: 'Supprimer la tâche T-001',
      exact: true,
    });
    await deleteButton.focus();
    await deleteButton.click();

    const dialog = page.getByRole('alertdialog', {
      name: 'Supprimer la tâche',
      exact: true,
    });
    const confirmButton = dialog.getByRole('button', {
      name: 'Supprimer la tâche',
      exact: true,
    });
    const cancelButton = dialog.getByRole('button', { name: 'Annuler' });

    await expect(confirmButton).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(cancelButton).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(confirmButton).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(deleteButton).toBeFocused();
  });
});

test.describe('responsive', () => {
  test('ouvre et referme la navigation latérale sur mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const menuButton = page.getByRole('button', { name: 'Ouvrir la navigation' });
    const sidebar = page.getByRole('complementary', { name: 'Navigation latérale' });
    const overlay = page.locator('.app__overlay');

    await expect(menuButton).toBeVisible();
    await expect(sidebar).not.toHaveClass(/sidebar--open/);

    await menuButton.click();
    await expect(sidebar).toHaveClass(/sidebar--open/);
    await expect(overlay).toHaveClass(/app__overlay--visible/);

    await page.getByRole('button', { name: 'Fermer la navigation' }).click();
    await expect(sidebar).not.toHaveClass(/sidebar--open/);
    await expect(overlay).not.toHaveClass(/app__overlay--visible/);
  });
});
