// ==========================================
// 1. SÉLECTION DES ÉLÉMENTS HTML
// ==========================================

// Récupération du formulaire.
const taskForm = document.getElementById("task-form");

// Récupération du conteneur des tâches.
const tasksContainer = document.getElementById("tasks-container");

// Récupération du bouton de soumission.
const submitButton = taskForm.querySelector('button[type="submit"]');

// Stocker la carte actuellement en cours de modification.
// null signifie qu'aucune tâche n'est en modification.
let taskCardEnModification = null;


// ==========================================
// 2. ÉCOUTE DE LA SOUMISSION DU FORMULAIRE
// ==========================================

taskForm.addEventListener("submit", function(event) {

    // Empêcher le rechargement automatique de la page.
    event.preventDefault();


    // ==========================================
    // 3. RÉCUPÉRATION DES INFORMATIONS
    // ==========================================

    // Récupérer les valeurs saisies dans le formulaire.
    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value;
    const responsible = document.getElementById("responsible").value.trim();
    const deadline = document.getElementById("deadline").value;
    const priority = document.getElementById("priority").value;


    // ==========================================
    // 4. VALIDATION DES CHAMPS OBLIGATOIRES
    // ==========================================

    // Vérifier que les champs obligatoires sont renseignés.
    if (title === "" || responsible === "" || deadline === "") {

        alert("Veuillez renseigner le titre, le responsable et la date limite.");

        return;
    }


    // ==========================================
    // 5. CRÉATION DE L'OBJET TASK
    // ==========================================

    // Regrouper les informations dans un objet.
    const task = {
        title: title,
        description: description,
        responsible: responsible,
        deadline: deadline,
        priority: priority
    };


    // ==========================================
    // 6. GESTION DE LA CRÉATION ET MODIFICATION
    // ==========================================

    // Vérifier si une tâche est déjà en cours de modification.
    if (taskCardEnModification !== null) {

        // ------------------------------------------
        // CAS 1 : MODIFICATION D'UNE TÂCHE EXISTANTE
        // ------------------------------------------

        // Mettre à jour le titre.
        taskCardEnModification.querySelector(".task-title").textContent = task.title;

        // Mettre à jour la description.
        taskCardEnModification.querySelector(".task-description").textContent =
            "Description : " + task.description;

        // Mettre à jour le responsable.
        taskCardEnModification.querySelector(".task-responsible").textContent =
            "Responsable : " + task.responsible;

        // Mettre à jour la date limite.
        taskCardEnModification.querySelector(".task-deadline").textContent =
            "Date limite : " + task.deadline;

        // Mettre à jour la priorité.
        taskCardEnModification.querySelector(".task-priority").textContent =
            "Priorité : " + task.priority;

        // Quitter le mode modification.
        taskCardEnModification = null;

    } else {

        // ------------------------------------------
        // CAS 2 : CRÉATION D'UNE NOUVELLE TÂCHE
        // ------------------------------------------

        // Créer le conteneur de la carte.
        const taskCard = document.createElement("div");
        taskCard.classList.add("task-card");


        // Créer le titre.
        const taskTitle = document.createElement("h3");
        taskTitle.classList.add("task-title");
        taskTitle.textContent = task.title;

        // Créer la description.
        const taskDescription = document.createElement("p");
        taskDescription.classList.add("task-description");
        taskDescription.textContent = "Description : " + task.description;

        // Créer le responsable.
        const taskResponsible = document.createElement("p");
        taskResponsible.classList.add("task-responsible");
        taskResponsible.textContent = "Responsable : " + task.responsible;

        // Créer la date limite.
        const taskDeadline = document.createElement("p");
        taskDeadline.classList.add("task-deadline");
        taskDeadline.textContent = "Date limite : " + task.deadline;

        // Créer la priorité.
        const taskPriority = document.createElement("p");
        taskPriority.classList.add("task-priority");
        taskPriority.textContent = "Priorité : " + task.priority;


        // Assembler les informations dans la carte.
        taskCard.appendChild(taskTitle);
        taskCard.appendChild(taskDescription);
        taskCard.appendChild(taskResponsible);
        taskCard.appendChild(taskDeadline);
        taskCard.appendChild(taskPriority);


        // ==========================================
        // CRÉATION DU BOUTON DE SUPPRESSION
        // ==========================================

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Supprimer";
        deleteButton.classList.add("delete-button");

        // Supprimer la carte lorsqu'on clique sur le bouton.
        deleteButton.addEventListener("click", function() {

            // Si cette carte était en cours de modification,
            // quitter également le mode modification.
            if (taskCardEnModification === taskCard) {
                taskCardEnModification = null;
                taskForm.reset();
                submitButton.textContent = "Créer une tâche";
            }

            taskCard.remove();
        });

        // Ajouter le bouton à la carte.
        taskCard.appendChild(deleteButton);


        // ==========================================
        // CRÉATION DU BOUTON DE MODIFICATION
        // ==========================================

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.textContent = "Modifier";
        editButton.classList.add("edit-button");

        // Préparer le formulaire pour modifier cette tâche.
        editButton.addEventListener("click", function() {

            // Mémoriser la carte à modifier.
            taskCardEnModification = taskCard;

            // Changer le texte du bouton de soumission.
            submitButton.textContent = "Enregistrer les modifications";

            // Réinjecter les informations dans le formulaire.
            document.getElementById("title").value = task.title;
            document.getElementById("description").value = task.description;
            document.getElementById("responsible").value = task.responsible;
            document.getElementById("deadline").value = task.deadline;
            document.getElementById("priority").value = task.priority;

        });

        // Ajouter le bouton à la carte.
        taskCard.appendChild(editButton);


        // Afficher la nouvelle carte dans la liste.
        tasksContainer.appendChild(taskCard);

    }


    // ==========================================
    // 7. RÉINITIALISATION DU FORMULAIRE
    // ==========================================

    // Vider les champs après une opération réussie.
    taskForm.reset();

    // Rétablir le texte initial du bouton.
    submitButton.textContent = "Créer une tâche";

});
