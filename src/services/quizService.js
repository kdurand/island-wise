import { recordQuizAttempt } from "../repositories/quizRepository";
import { getModuleById } from "../repositories/learningRepository";

import { unlockEligibleAchievements } from "./achievementService";
import { ACTIVITY_TYPES } from "../constants/gamification";
import { awardActivityXP } from "./gamificationService";

export function evaluateAnswer(question, selectedOptionId) {
  const selectedOption = question.options.find(
    option => option.id === selectedOptionId
  );

  const correctOption = question.options.find(
    option => option.isCorrect
  );

  if (!selectedOption) {
    throw new Error('Selected answer is invalid');
  }

  if (!correctOption) {
    throw new Error('Question has no correct answer');
  }

  return {
    questionId: question.id,
    selectedOptionId: selectedOption.id,
    correctOptionId: correctOption.id,
    isCorrect: selectedOption.isCorrect,
    explanation: question.explanation,
  };
}

export function calculateQuizResult(
  questions,
  answers,
  passPercentage
) {
  const totalQuestions = questions.length;

  if (totalQuestions === 0) {
    throw new Error('Cannot calculate an empty quiz');
  }

  const questionIds = new Set(
    questions.map(question => question.id)
  );

  const answeredIds = new Set(
    answers.map(answer => answer.questionId)
  );

  if (
    answers.length !== totalQuestions ||
    answeredIds.size !== totalQuestions ||
    answers.some(
      answer => !questionIds.has(answer.questionId)
    )
  ) {
    throw new Error('Quiz answers are incomplete or invalid');
  }

  const correctAnswers = questions.reduce(
    (total, question) => {
      const answer = answers.find(
        item => item.questionId === question.id
      );

      const evaluation = evaluateAnswer(
        question,
        answer.selectedOptionId
      );

      return total + (evaluation.isCorrect ? 1 : 0);
    },
    0
  );

  const scorePercentage =
    (correctAnswers / totalQuestions) * 100;

  return {
    correctAnswers,
    incorrectAnswers: totalQuestions - correctAnswers,
    totalQuestions,
    scorePercentage,
    passPercentage,
    passed: scorePercentage >= passPercentage,
  };
}

export async function submitQuizAttempt(
  db,
  moduleId,
  questions,
  answers
) {
  let submission = null;

  await db.withExclusiveTransactionAsync(
    async tx => {
      const module = await getModuleById(
        tx,
        moduleId
      );

      if (!module) {
        throw new Error('Learning module not found');
      }

      const result = calculateQuizResult(
        questions,
        answers,
        module.pass_percentage
      );

      const attemptId = await recordQuizAttempt(
        tx,
        {
          moduleId,
          correctAnswers: result.correctAnswers,
          totalQuestions: result.totalQuestions,
          scorePercentage: result.scorePercentage,
          passed: result.passed,
        }
      );

      let reward = null;

      if (result.passed) {
        reward = await awardActivityXP(
          tx,
          ACTIVITY_TYPES.MODULE,
          moduleId
        );
      }

      const newlyUnlockedAchievements =
        await unlockEligibleAchievements(tx);

      submission = {
        attemptId,
        ...result,
        reward,
        newlyUnlockedAchievements,
      };
    }
  );

  return submission;
}