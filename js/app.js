// ==========================================
// 1. SÉLECTION DES ÉLÉMENTS HTML
// ==========================================

// Récupération du formulaire.
const taskForm = document.getElementById("task-form");

// Récupération du conteneur des tâches.
const tasksContainer = document.getElementById("tasks-container");


// ==========================================
// 2. ÉCOUTE DE LA SOUMISSION DU FORMULAIRE
// ==========================================

taskForm.addEventListener("submit", function(event) {

    

    // Empêche le rechargement automatique de la page.
    event.preventDefault();


    // ==========================================
    // 3. RÉCUPÉRATION DES INFORMATIONS
    // ==========================================

    // ==========================================
// VALIDATION DES CHAMPS OBLIGATOIRES
// ==========================================

// Vérification du titre.
const title = document.getElementById("title").value.trim();

// Vérification du responsable.
const responsible = document.getElementById("responsible").value.trim();

// Vérification de la date limite.
const deadline = document.getElementById("deadline").value;

// Si l'un des champs obligatoires est vide,
// on affiche un message et on arrête l'exécution.
if (title === "" || responsible === "" || deadline === "") {

    alert("Veuillez renseigner le titre, le responsable et la date limite.");

    return;
}
    const description = document.getElementById("description").value;

    const priority = document.getElementById("priority").value;


    // ==========================================
    // 4. CRÉATION DE L'OBJET TASK
    // ==========================================

    // Regroupement des informations dans un objet.
    const task = {
        title: title,
        description: description,
        responsible: responsible,
        deadline: deadline,
        priority: priority
    };


    // ==========================================
    // 5. CRÉATION DE LA CARTE HTML
    // ==========================================

    // Création d'un conteneur pour notre tâche.
    const taskCard = document.createElement("div");

    // Attribution d'une classe CSS à la carte.
    taskCard.classList.add("task-card");


    // Création du titre de la tâche.
    const taskTitle = document.createElement("h3");

    // Insertion du titre récupéré dans le formulaire.
    taskTitle.textContent = task.title;


    // Création de la description.
    const taskDescription = document.createElement("p");

    taskDescription.textContent = "Description : " + task.description;


    // Création du responsable.
    const taskResponsible = document.createElement("p");

    taskResponsible.textContent = "Responsable : " + task.responsible;


    // Création de la date limite.
    const taskDeadline = document.createElement("p");

    taskDeadline.textContent = "Date limite : " + task.deadline;


    // Création de la priorité.
    const taskPriority = document.createElement("p");

    taskPriority.textContent = "Priorité : " + task.priority;


    // ==========================================
    // 6. ASSEMBLAGE DE LA CARTE
    // ==========================================

    // Ajout des informations dans la carte.
    taskCard.appendChild(taskTitle);
    taskCard.appendChild(taskDescription);
    taskCard.appendChild(taskResponsible);
    taskCard.appendChild(taskDeadline);
    taskCard.appendChild(taskPriority);


    // ==========================================
    // 7. CRÉATION DU BOUTON DE SUPPRESSION
    // ==========================================

    // Créer un bouton HTML.
    const deleteButton = document.createElement("button");

    // Définir le type et le texte du bouton.
    deleteButton.type = "button";
    deleteButton.textContent = "Supprimer";

    // Ajouter une classe CSS pour pouvoir le personnaliser.
    deleteButton.classList.add("delete-button");

    // Écouter le clic sur le bouton.
    deleteButton.addEventListener("click", function() {
        // Supprimer uniquement la carte associée à ce bouton.
        taskCard.remove();
    });

    // Ajouter le bouton à la carte.
    taskCard.appendChild(deleteButton);


    // ==========================================
    // 7. AFFICHAGE DE LA CARTE
    // ==========================================

    // Ajout de la carte dans le conteneur des tâches.
    tasksContainer.appendChild(taskCard);

    // ==========================================
    // 8. RÉINITIALISATION DU FORMULAIRE
    // ==========================================

    // Vide les champs après la création réussie de la tâche.
    taskForm.reset();

});