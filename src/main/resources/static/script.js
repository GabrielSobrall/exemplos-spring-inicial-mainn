document.addEventListener("DOMContentLoaded", () => {

  const API_URL = "http://localhost:8080/tarefas";

  const taskListDiv = document.getElementById("task-list");
  const addTaskBtn = document.getElementById("add-task-btn");
  const formContainer = document.getElementById("form-container");
  const taskForm = document.getElementById("new-task-form");
  const tarefaIdInput = document.getElementById("tarefaId");
  const cancelBtn = document.getElementById("cancel-btn");

  function showPopup(title, message, isError = false) {
    const popup = document.getElementById("popup");
    const popupTitle = document.getElementById("popup-title");
    const popupMessage = document.getElementById("popup-message");

    popupTitle.textContent = title;
    popupMessage.textContent = message;

    popup.classList.remove("hidden");
    popup.classList.toggle("error", isError);
    popup.classList.toggle("success", !isError);

    document.getElementById("popup-btn").onclick = () => {
      popup.classList.add("hidden");

      if (!isError) {
        fetchAndRenderTasks();
        formContainer.classList.add("hidden");
        addTaskBtn.classList.remove("hidden");
        cancelBtn.classList.add("hidden");
        taskForm.reset();
        tarefaIdInput.value = "";
      }
    };
  }

  function showDeleteConfirm(id, onConfirm) {
    const popup = document.getElementById("popup-confirm");
    const msg = document.getElementById("confirm-message");

    msg.textContent = `Deseja excluir a tarefa ID ${id}?`;
    popup.classList.remove("hidden");

    document.getElementById("confirm-no").onclick = () => {
      popup.classList.add("hidden");
    };

    document.getElementById("confirm-yes").onclick = () => {
      popup.classList.add("hidden");
      onConfirm();
    };
  }

  async function fetchAndRenderTasks() {
    try {
      const response = await fetch(API_URL);
      const tasks = await response.json();

      taskListDiv.innerHTML = "";

      tasks.forEach((task) => {
        const taskCard = document.createElement("div");
        taskCard.className = "task-card";

        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const dataTermino = new Date(task.dataTermino);

        let overdueTag = "";
        if (dataTermino < hoje) {
          overdueTag = '<span class="overdue-tag">ATRASADA</span>';
        }

        const dataFormatada = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" })
          .format(dataTermino);

        taskCard.innerHTML = `
          <h3>${task.titulo} ${overdueTag}</h3>
          <p><strong>Responsável:</strong> ${task.responsavel}</p>
          <p><strong>Data de término:</strong> ${dataFormatada}</p>
          <p>${task.detalhamento || ""}</p>
          <div class="card-actions">
            <button class="edit-btn" data-id="${task.id}">Alterar</button>
            <button class="delete-btn" data-id="${task.id}">Excluir</button>
          </div>
        `;

        taskListDiv.appendChild(taskCard);
      });

      attachCardEventListeners();
    } catch (error) {
      showPopup("Erro", "Não foi possível carregar as tarefas.", true);
    }
  }

  function attachCardEventListeners() {

    document.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const id = e.target.dataset.id;
        await loadTaskIntoForm(id);
        formContainer.classList.remove("hidden");
        addTaskBtn.classList.add("hidden");
        cancelBtn.classList.remove("hidden");
      });
    });

    document.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = e.target.dataset.id;

        showDeleteConfirm(id, async () => {
          try {
            const resp = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
            if (resp.ok) {
              showPopup("Sucesso!", "Tarefa excluída com sucesso!");
            } else {
              showPopup("Erro", "Falha ao excluir a tarefa.", true);
            }
          } catch (err) {
            showPopup("Erro", "Erro de comunicação com o servidor.", true);
          }
        });
      });
    });
  }

  async function loadTaskIntoForm(id) {
    try {
      const resp = await fetch(`${API_URL}/${id}`);
      const task = await resp.json();

      document.getElementById("titulo").value = task.titulo;
      document.getElementById("responsavel").value = task.responsavel;
      document.getElementById("dataTermino").value = task.dataTermino;
      document.getElementById("detalhamento").value = task.detalhamento;

      tarefaIdInput.value = task.id;
    } catch (error) {
      showPopup("Erro", "Não foi possível carregar a tarefa.", true);
    }
  }

  async function handleFormSubmit(event) {
    event.preventDefault();

    const formData = new FormData(taskForm);
    const id = tarefaIdInput.value;

    const taskData = {
      titulo: formData.get("titulo"),
      responsavel: formData.get("responsavel"),
      dataTermino: formData.get("dataTermino"),
      detalhamento: formData.get("detalhamento"),
    };

    try {
      const response = await fetch(id ? `${API_URL}/${id}` : API_URL, {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskData),
      });

      if (response.ok) {
        showPopup("Sucesso!", "Tarefa salva com sucesso!");
      } else {
        showPopup("Erro", "Não foi possível salvar a tarefa.", true);
      }

    } catch (error) {
      showPopup("Erro", "Falha ao salvar. Verifique o servidor.", true);
    }
  }

  taskForm.addEventListener("submit", handleFormSubmit);

  addTaskBtn.addEventListener("click", () => {
    taskForm.reset();
    tarefaIdInput.value = "";
    formContainer.classList.remove("hidden");
    addTaskBtn.classList.add("hidden");
    cancelBtn.classList.remove("hidden");
  });

  cancelBtn.addEventListener("click", () => {
    taskForm.reset();
    tarefaIdInput.value = "";
    formContainer.classList.add("hidden");
    addTaskBtn.classList.remove("hidden");
    cancelBtn.classList.add("hidden");
  });

  fetchAndRenderTasks();
});
