import './QuizNavigator.css';

export function QuizNavigator({
  questions = [],
  answers = {},
  currentIndex = 0,
  onSelectIndex,
}) {
  const totalQuestions = questions.length;
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;

  return (
    <nav className="org-quiz-nav" aria-label="Navigasi nomor soal kuis">
      <div className="org-quiz-nav__strip">
        {questions.map((question, index) => {
          const isActive = index === currentIndex;
          const isAnswered = Boolean(answers[question.id]);

          const btnClasses = [
            'org-quiz-nav__btn',
            isActive ? 'org-quiz-nav__btn--active' : '',
            !isActive && isAnswered ? 'org-quiz-nav__btn--answered' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={question.id}
              type="button"
              className={btnClasses}
              aria-current={isActive ? 'step' : undefined}
              aria-label={`Soal ${index + 1}${
                isActive
                  ? ' (sedang dibuka)'
                  : isAnswered
                    ? ' (sudah dijawab)'
                    : ' (belum dijawab)'
              }`}
              onClick={() => onSelectIndex?.(index)}
            >
              <span>{index + 1}</span>
              {isAnswered && !isActive && (
                <span className="org-quiz-nav__dot" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      <p className="org-quiz-nav__progress">
        {answeredCount} dari {totalQuestions} soal terjawab
      </p>
    </nav>
  );
}
