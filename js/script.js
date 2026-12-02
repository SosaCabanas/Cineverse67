// IMPORTAR RECOMENDACIONES

import { recommendations } from "./recommendations.js";


// ELEMENTOS HTML

const questionTitle = document.getElementById("questionTitle");
const questionDescription = document.getElementById("questionDescription");
const optionsContainer = document.getElementById("optionsContainer");

const questionNumber = document.getElementById("questionNumber");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");

const nextButton = document.getElementById("nextButton");
const backButton = document.getElementById("backButton");

const quizContainer = document.getElementById("quizContainer");
const resultsSection = document.getElementById("resultsSection");
const recommendationsGrid = document.getElementById("recommendationsGrid");

const restartButton = document.getElementById("restartButton");
const resultDescription = document.getElementById("resultDescription");


// PREGUNTAS

const questions = [

    {
        title: "¿Qué quieres descubrir?",
        description: "Selecciona una categoría.",

        options: [
            { value: "peliculas", label: "🎬 Películas", detail: "Historias para disfrutar." },
            { value: "series", label: "📺 Series", detail: "Historias por episodios." },
            { value: "videojuegos", label: "🎮 Videojuegos", detail: "Mundos para explorar." },
            { value: "sorpresa", label: "🎲 Sorpréndeme", detail: "Cualquier categoría." }
        ]
    },

    {
        title: "¿Qué géneros te gustan?",
        description: "Selecciona el género que prefieres.",

        options: [
            { value: "accion", label: "⚔️ Acción", detail: "Adrenalina y emoción." },
            { value: "aventura", label: "🌎 Aventura", detail: "Exploración y descubrimientos." },
            { value: "misterio", label: "🔎 Misterio", detail: "Secretos y enigmas." },
            { value: "ciencia", label: "🚀 Ciencia ficción", detail: "Tecnología y otros mundos." },
            { value: "comedia", label: "😂 Comedia", detail: "Diversión y humor." },
            { value: "fantasia", label: "✨ Fantasía", detail: "Magia y mundos imaginarios." },
            { value: "creatividad", label: "🎨 Creatividad", detail: "Construcción y creación." },
            { value: "terror", label: "👻 Terror", detail: "Suspenso y miedo." }
        ]
    },

    {
        title: "¿Qué ambiente prefieres?",
        description: "Elige la sensación que quieres experimentar.",

        options: [
            { value: "oscuro", label: "🌑 Oscuro", detail: "Misterioso y enigmático." },
            { value: "emocionante", label: "🔥 Emocionante", detail: "Intenso y lleno de energía." },
            { value: "relajado", label: "🌿 Relajado", detail: "Tranquilo y agradable." },
            { value: "divertido", label: "🎉 Divertido", detail: "Ligero y entretenido." },
            { value: "misterioso", label: "🔮 Intrigante", detail: "Con sorpresas y secretos." }
        ]
    },

    {
        title: "¿Qué importancia tiene la historia?",
        description: "Esto nos ayudará a encontrar algo que disfrutes.",

        options: [
            { value: "importante", label: "📖 Muchísima", detail: "Quiero una buena historia." },
            { value: "normal", label: "⚖️ Intermedia", detail: "Historia y entretenimiento." },
            { value: "poca", label: "🎯 Poca", detail: "Prefiero disfrutar sin complicaciones." }
        ]
    }

];


// ESTADO

let currentQuestion = 0;
let answers = [null, null, null, null];


// MOSTRAR PREGUNTAS

function showQuestion() {

    const question = questions[currentQuestion];

    questionTitle.textContent = question.title;
    questionDescription.textContent = question.description;

    questionNumber.textContent =
        `Pregunta ${currentQuestion + 1} de ${questions.length}`;

    const progress = ((currentQuestion + 1) / questions.length) * 100;

    progressPercent.textContent = `${progress}%`;
    progressFill.style.width = `${progress}%`;

    optionsContainer.innerHTML = "";

    question.options.forEach(option => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "option-card";

        button.innerHTML = `
            <strong>${option.label}</strong>
            <small>${option.detail}</small>
        `;

        if (answers[currentQuestion] === option.value) {
            button.classList.add("selected");
        }

        button.addEventListener("click", () => {

            answers[currentQuestion] = option.value;

            showQuestion();

        });

        optionsContainer.appendChild(button);

    });

    backButton.disabled = currentQuestion === 0;

    nextButton.disabled = answers[currentQuestion] === null;

    nextButton.textContent =
        currentQuestion === questions.length - 1
            ? "Ver recomendaciones →"
            : "Continuar →";

}


// ÁRBOL DE DECISIONES

function decisionTree() {

    const category = answers[0];

    if (category === "sorpresa") {
        return recommendations;
    }

    return recommendations.filter(item => {
        return item.category === category;
    });

}


// SISTEMA DE PUNTUACIÓN

function calculateScore(item) {

    let score = 0;

    const genre = answers[1];
    const mood = answers[2];
    const story = answers[3];

    if (item.genre.includes(genre)) {
        score += 5;
    }

    if (item.mood.includes(mood)) {
        score += 3;
    }

    if (item.story === story) {
        score += 2;
    }

    return score;

}


// GENERAR RECOMENDACIONES

function generateRecommendations() {

    const candidates = decisionTree();

    const results = candidates.map(item => {

        return {
            ...item,
            score: calculateScore(item)
        };

    });

    results.sort((a, b) => b.score - a.score);

    return results.slice(0, 6);

}


// BUSCAR PORTADA EN WIKIPEDIA

async function loadCover(item, imageElement, fallbackElement) {

    try {

        const url =
            `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(item.wiki)}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("No se encontró la imagen");
        }

        const data = await response.json();

        if (data.thumbnail && data.thumbnail.source) {

            imageElement.src = data.thumbnail.source;
            imageElement.hidden = false;
            fallbackElement.hidden = true;

        }

    } catch (error) {

        console.log(`No se pudo cargar la portada de ${item.title}`);

    }

}


// MOSTRAR RESULTADOS

function showResults() {

    const results = generateRecommendations();

    quizContainer.hidden = true;
    resultsSection.hidden = false;

    resultDescription.textContent =
        "Estas recomendaciones fueron seleccionadas según tus respuestas.";

    recommendationsGrid.innerHTML = "";

    results.forEach(item => {

        const card = document.createElement("article");

        card.className = "recommendation-card";

        const percentage = Math.round((item.score / 10) * 100);

        card.innerHTML = `

            <div class="recommendation-cover">

                <img
                    class="cover-image"
                    alt="Portada de ${item.title}"
                    hidden
                >

                <span class="cover-fallback">
                    ${item.icon}
                </span>

            </div>

            <div class="recommendation-content">

                <span class="category-label">
                    ${item.category}
                </span>

                <h3>${item.title}</h3>

                <p>${item.description}</p>

                <span class="match">
                    Coincidencia: ${percentage}%
                </span>

                <p class="genre-text">
                    Géneros: ${item.genre.join(", ")}
                </p>

            </div>

        `;

        recommendationsGrid.appendChild(card);

        const image = card.querySelector(".cover-image");
        const fallback = card.querySelector(".cover-fallback");

        loadCover(item, image, fallback);

    });

    resultsSection.scrollIntoView({
        behavior: "smooth"
    });

}


// BOTÓN SIGUIENTE

nextButton.addEventListener("click", () => {

    if (answers[currentQuestion] === null) return;

    if (currentQuestion < questions.length - 1) {

        currentQuestion++;

        showQuestion();

    } else {

        showResults();

    }

});


// BOTÓN ANTERIOR

backButton.addEventListener("click", () => {

    if (currentQuestion > 0) {

        currentQuestion--;

        showQuestion();

    }

});


// REINICIAR

restartButton.addEventListener("click", () => {

    currentQuestion = 0;

    answers = [null, null, null, null];

    resultsSection.hidden = true;
    quizContainer.hidden = false;

    showQuestion();

    document.getElementById("cuestionario").scrollIntoView({
        behavior: "smooth"
    });

});


// INICIAR

showQuestion();