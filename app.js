const btn = document.querySelector('.talk');
const content = document.querySelector('.content');

function speak(text) {
    const text_speak = new SpeechSynthesisUtterance(text);
    text_speak.rate = 1;
    text_speak.volume = 1;
    text_speak.pitch = 1;
    window.speechSynthesis.speak(text_speak);
}

function wishMe() {
    var day = new Date();
    var hour = day.getHours();
    if (hour >= 0 && hour < 12) {
        speak("Good Morning Boss...");
    } else if (hour >= 12 && hour < 17) {
        speak("Good Afternoon Master...");
    } else {
        speak("Good Evening Sir...");
    }
}

window.addEventListener('load', () => {
    speak("Initializing JARVIS...");
    wishMe();
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();

let userPoints = 0;

function awardPoints(points) {
    userPoints += points;
    speak(`You've earned ${points} points. You now have ${userPoints} points.`);
}

function rememberInteraction(key, value) {
    localStorage.setItem(key, value);
}

function recallInteraction(key) {
    return localStorage.getItem(key);
}

function analyzeSentiment(message) {
    const positiveWords = ['happy', 'great', 'excited', 'good', 'love'];
    const negativeWords = ['sad', 'angry', 'bad', 'upset', 'frustrated'];
    let sentiment = 'neutral';
    for (let word of positiveWords) {
        if (message.includes(word)) {
            sentiment = 'positive';
            break;
        }
    }
    for (let word of negativeWords) {
        if (message.includes(word)) {
            sentiment = 'negative';
            break;
        }
    }
    return sentiment;
}

function handleSentimentResponse(sentiment) {
    if (sentiment === 'positive') {
        speak("I'm glad you're feeling great! How can I assist you today?");
    } else if (sentiment === 'negative') {
        speak("I'm sorry you're feeling down. Is there anything I can do to help?");
    } else {
        speak("I'm here to help. Let me know what you need.");
    }
}

function giveHealthAdvice() {
    const healthTips = [
        "Remember to drink water and stay hydrated.",
        "Take a short break if you've been sitting for too long.",
        "Get up and stretch to relieve stress.",
        "It's a good idea to step outside and get some fresh air."
    ];
    let randomTip = healthTips[Math.floor(Math.random() * healthTips.length)];
    speak(randomTip);
}

function showVisualInfo(message) {
    if (message.includes('show me')) {
        let query = message.split('show me ')[1];
        window.open(`https://www.google.com/search?tbm=isch&q=${query}`, "_blank");
        speak(`Here are some images of ${query}`);
    }
}

// Function to calculate math expressions
function calculateExpression(expression) {
    try {
        let result = eval(expression);
        speak(`The answer is ${result}`);
    } catch (error) {
        speak("I couldn't calculate that. Please try again.");
    }
}

function startQuiz() {
    const questions = [
        { question: "What is the capital of France?", answer: "paris" },
        { question: "What is 2 + 2?", answer: "4" },
        { question: "Who wrote Hamlet?", answer: "shakespeare" }
    ];
    let currentQuestion = 0;
    function askQuestion() {
        speak(questions[currentQuestion].question);
        recognition.onresult = (event) => {
            let userAnswer = event.results[0][0].transcript.toLowerCase();
            if (userAnswer.includes(questions[currentQuestion].answer)) {
                speak("Correct!");
                awardPoints(10);
            } else {
                speak("Sorry, that's incorrect.");
            }
            currentQuestion++;
            if (currentQuestion < questions.length) {
                askQuestion();
            } else {
                speak("Quiz complete!");
            }
        };
    }
    askQuestion();
}

// Function to handle compound commands
function takeCommand(message) {
    let sentiment = analyzeSentiment(message);
    handleSentimentResponse(sentiment);

    // Replace words with corresponding operators
    message = message.replace("plus", "+")
                     .replace("minus", "-")
                     .replace("times", "*")
                     .replace("divided by", "/");

    // Split commands by "and" to handle multiple actions
    let commands = message.split(" and ");
    commands.forEach((command) => {
        // Trim spaces in each command
        command = command.trim();

        // Detect and calculate math expressions
        if (command.match(/(\d+)\s*(\+|-|\*|\/)\s*(\d+)/)) {
            let expression = command.match(/(\d+)\s*(\+|-|\*|\/)\s*(\d+)/)[0];
            calculateExpression(expression);
        }
        else if (command.includes('open calculator')) {
            window.open('Calculator:///');
            speak("Opening Calculator");
        }
        else if (command.includes('hello') || command.includes('hi')) {
            speak("Hello Sir, How May I Help You?");
        }
        else if (command.includes("open google")) {
            window.open("https://google.com", "_blank");
            speak("Opening Google...");
            awardPoints(5);
        } else if (command.includes("open youtube")) {
            window.open("https://youtube.com", "_blank");
            speak("Opening YouTube...");
            awardPoints(5);
        } else if (command.includes("open facebook")) {
            window.open("https://facebook.com", "_blank");
            speak("Opening Facebook...");
            awardPoints(5);
        } else if (command.includes('health advice') || command.includes('wellbeing')) {
            giveHealthAdvice();
            awardPoints(5);
        } else if (command.includes('remember')) {
            let key = command.split('remember ')[1];
            speak(`What should I remember about ${key}?`);
            recognition.onresult = (event) => {
                let memoryValue = event.results[0][0].transcript;
                rememberInteraction(key, memoryValue);
                speak(`I will remember that ${key} is ${memoryValue}`);
            };
        } else if (command.includes('what do you remember about')) {
            let key = command.split('about ')[1];
            let memoryValue = recallInteraction(key);
            if (memoryValue) {
                speak(`You told me that ${key} is ${memoryValue}`);
            } else {
                speak(`I don't remember anything about ${key}`);
            }
        } else if (command.includes('show me')) {
            showVisualInfo(command);
        } else if (command.includes('start quiz')) {
            startQuiz();
        } else if (command.includes('what is') || command.includes('who is') || command.includes('what are')) {
            window.open(`https://www.google.com/search?q=${command.replace(" ", "+")}`, "_blank");
            speak("This is what I found on the internet regarding " + command);
        } else if (command.includes('wikipedia')) {
            window.open(`https://en.wikipedia.org/wiki/${command.replace("wikipedia", "")}`, "_blank");
            speak("This is what I found on Wikipedia regarding " + command);
        } else if (command.includes('time')) {
            const time = new Date().toLocaleString(undefined, { hour: "numeric", minute: "numeric" });
            speak(time);
        } else if (command.includes('date')) {
            const date = new Date().toLocaleString(undefined, { month: "short", day: "numeric" });
            speak(date);
        } else {
            window.open(`https://www.google.com/search?q=${command.replace(" ", "+")}`, "_blank");
            speak("I found some information for " + command + " on Google");
        }
    });
}

recognition.onresult = (event) => {
    const currentIndex = event.resultIndex;
    const transcript = event.results[currentIndex][0].transcript;
    content.textContent = transcript;
    takeCommand(transcript.toLowerCase());
}

btn.addEventListener('click', () => {
    content.textContent = "Listening...";
    recognition.start();
});
