import React, { useState } from 'react';
import axios from 'axios';

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
};

const Quiz = ({ userId, selectedDocument }) => {
    const [allQuestions, setAllQuestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [totalScore, setTotalScore] = useState(0);
    const [isQuizActive, setIsQuizActive] = useState(false);
    const [showBatchComplete, setShowBatchComplete] = useState(false);
    const [selectedOption, setSelectedOption] = useState('');
    const [feedback, setFeedback] = useState('');
    const [latestMessageId, setLatestMessageId] = useState(null);

    const handleGenerateQuiz = async (isAdditional = false) => {
        setLoading(true);
        setFeedback('');

        if (!isAdditional) {
            // Starting new quiz from scratch
            setAllQuestions([]);
            setTotalScore(0);
            setCurrentQuestionIndex(0);
            setIsQuizActive(true);
            setShowBatchComplete(false);
            setLatestMessageId(null);
        }

        try {
            const response = await axios.post('/api/quiz', {
                filename: selectedDocument
            }, getAuthHeader());

            let rawContent = response.data;
            if (typeof response.data === 'object' && response.data.content) {
                rawContent = response.data.content;
                setLatestMessageId(response.data.messageId);
            }

            let parsedQuestions = rawContent;
            if (typeof rawContent === 'string') {
                try {
                    parsedQuestions = JSON.parse(rawContent);
                } catch (e) {
                    console.error("Failed to parse quiz JSON", e);
                    setFeedback(rawContent);
                    return;
                }
            }

            if (Array.isArray(parsedQuestions)) {
                if (isAdditional) {
                    // Add new questions to existing ones
                    setAllQuestions(prev => [...prev, ...parsedQuestions]);

                    // Move to the first new question (current index was pointing to the last answered one)
                    setCurrentQuestionIndex(prev => prev + 1);
                    setSelectedOption(''); // Clear selection for the new question

                    setShowBatchComplete(false);
                } else {
                    // Start fresh
                    setAllQuestions(parsedQuestions);
                }
            } else {
                console.error("Invalid quiz format received:", parsedQuestions);
                setFeedback("Received invalid quiz format. Please try again.");
            }
        } catch (error) {
            console.error("Quiz error:", error);
            // If main logic failed, show a user friendly error
            setFeedback(typeof error.response?.data === 'string'
                ? error.response.data
                : 'Error generating quiz. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPdf = async () => {
        if (!latestMessageId) return;
        try {
            const response = await axios.get(`/api/chat/export/pdf/message/${latestMessageId}`, {
                ...getAuthHeader(),
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `quiz-batch-${latestMessageId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Download failed", error);
        }
    };

    const handleOptionSelect = (option) => {
        setSelectedOption(option);
    };

    const handleNextQuestion = () => {
        const currentQuestion = allQuestions[currentQuestionIndex];
        if (selectedOption === currentQuestion.answer) {
            setTotalScore(totalScore + (currentQuestion.points || 10));
        }

        const nextQuestion = currentQuestionIndex + 1;
        if (nextQuestion < allQuestions.length) {
            setCurrentQuestionIndex(nextQuestion);
            setSelectedOption('');
        } else {
            // Reached end of current batch
            setShowBatchComplete(true);
        }
    };

    const handleEndQuiz = () => {
        setIsQuizActive(false);
    };

    return (
        <div className="p-4 bg-white rounded shadow-md">
            <h2 className="mb-4 text-xl font-bold">Interactive Quiz Generator</h2>

            {!isQuizActive && !loading && (
                <button
                    className="px-4 py-2 mb-4 font-bold text-white bg-purple-500 rounded hover:bg-purple-700"
                    onClick={() => handleGenerateQuiz(false)}
                >
                    Start New Quiz
                </button>
            )}

            {loading && <p className="text-gray-500">Generating questions...</p>}

            {feedback && <p className="text-red-500">{feedback}</p>}

            {isQuizActive && allQuestions.length > 0 && !showBatchComplete && (
                <div className="mt-4">
                    <div className="mb-2 text-sm text-gray-500">
                        Question {currentQuestionIndex + 1} of {allQuestions.length} | Score: {totalScore} points
                    </div>
                    <h3 className="mb-4 text-lg font-semibold">{allQuestions[currentQuestionIndex].question}</h3>

                    <div className="space-y-2">
                        {allQuestions[currentQuestionIndex].options.map((option, index) => (
                            <button
                                key={index}
                                className={`w-full p-3 text-left border rounded transition-colors ${selectedOption === option
                                    ? 'bg-blue-100 border-blue-500 text-blue-800'
                                    : 'hover:bg-gray-50'
                                    }`}
                                onClick={() => handleOptionSelect(option)}
                            >
                                {option}
                            </button>
                        ))}
                    </div>

                    <button
                        className={`mt-6 w-full py-2 font-bold text-white rounded ${selectedOption
                            ? 'bg-blue-600 hover:bg-blue-700'
                            : 'bg-gray-300 cursor-not-allowed'
                            }`}
                        onClick={handleNextQuestion}
                        disabled={!selectedOption}
                    >
                        {currentQuestionIndex === allQuestions.length - 1 ? 'Submit Answer' : 'Next Question'}
                    </button>
                </div>
            )}

            {showBatchComplete && (
                <div className="mt-6 text-center">
                    <h3 className="text-2xl font-bold mb-2">Batch Complete!</h3>
                    <p className="text-xl mb-4">Current Score: <span className="text-green-600 font-bold">{totalScore}</span> points</p>
                    <p className="text-gray-600 mb-6">You've answered {allQuestions.length} questions so far.</p>

                    <div className="flex gap-4 justify-center">
                        {latestMessageId && (
                            <button
                                onClick={handleDownloadPdf}
                                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-bold flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                Download Batch PDF
                            </button>
                        )}
                        <button
                            className="px-6 py-2 font-bold text-white bg-purple-500 rounded hover:bg-purple-700"
                            onClick={() => handleGenerateQuiz(true)}
                            disabled={loading}
                        >
                            Generate More Questions
                        </button>
                        <button
                            className="px-6 py-2 font-bold text-white bg-gray-500 rounded hover:bg-gray-700"
                            onClick={handleEndQuiz}
                        >
                            That's Enough
                        </button>
                    </div>
                </div>
            )}

            {!isQuizActive && allQuestions.length > 0 && (
                <div className="mt-6 text-center">
                    <h3 className="text-2xl font-bold mb-2">Quiz Completed!</h3>
                    <p className="text-xl mb-2">Final Score: <span className="text-green-600 font-bold">{totalScore}</span> points</p>
                    <p className="text-gray-600 mb-6">Total Questions Answered: {allQuestions.length}</p>
                    <div className="flex gap-4 justify-center mt-4">
                        {latestMessageId && (
                            <button
                                onClick={handleDownloadPdf}
                                className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-bold flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                Download Last Batch PDF
                            </button>
                        )}
                        <button
                            className="px-6 py-2 font-bold text-white bg-purple-500 rounded hover:bg-purple-700"
                            onClick={() => handleGenerateQuiz(false)}
                        >
                            Start New Quiz
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Quiz;
