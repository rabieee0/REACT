from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Quiz, Question, Answer, Score
from .serializers import (
    QuizSerializer, QuizPublicSerializer, QuestionSerializer,
    ScoreSerializer, QuizSubmitSerializer
)


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user.is_authenticated
        return request.user.is_authenticated and request.user.is_admin_role


class QuizListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminOrReadOnly]

    def get_serializer_class(self):
        # Admin sees full data; others see public view
        if self.request.user.is_admin_role:
            return QuizSerializer
        return QuizPublicSerializer

    def get_queryset(self):
        return Quiz.objects.filter(is_active=True)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class QuizDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Quiz.objects.all()
    permission_classes = [IsAdminOrReadOnly]

    def get_serializer_class(self):
        if self.request.user.is_admin_role:
            return QuizSerializer
        return QuizPublicSerializer


class QuestionCreateView(generics.CreateAPIView):
    """Admin adds questions to a quiz."""
    serializer_class = QuestionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        if not self.request.user.is_admin_role:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Only admins can add questions.')
        quiz = Quiz.objects.get(pk=self.kwargs['quiz_pk'])
        serializer.save(quiz=quiz)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def submit_quiz(request, pk):
    """
    Student submits quiz answers.
    Payload: { "answers": [{"question_id": 1, "answer_id": 3}, ...] }
    Returns score breakdown.
    """
    try:
        quiz = Quiz.objects.get(pk=pk, is_active=True)
    except Quiz.DoesNotExist:
        return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)

    serializer = QuizSubmitSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    submitted = {
        item['question_id']: item['answer_id']
        for item in serializer.validated_data['answers']
    }

    questions = quiz.questions.prefetch_related('answers')
    raw_score = 0
    max_score = sum(q.points for q in questions)
    answers_snapshot = {}

    for question in questions:
        selected_id = submitted.get(question.id)
        correct_answer = question.answers.filter(is_correct=True).first()
        is_correct = selected_id == (correct_answer.id if correct_answer else None)
        if is_correct:
            raw_score += question.points
        answers_snapshot[str(question.id)] = {
            'selected': selected_id,
            'correct': correct_answer.id if correct_answer else None,
            'is_correct': is_correct,
        }

    percentage = (raw_score / max_score * 100) if max_score > 0 else 0
    passed = percentage >= quiz.passing_score

    score = Score.objects.create(
        quiz=quiz,
        user=request.user,
        raw_score=raw_score,
        max_score=max_score,
        percentage=percentage,
        passed=passed,
        answers_data=answers_snapshot,
    )

    return Response(ScoreSerializer(score).data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_scores(request):
    scores = Score.objects.filter(user=request.user).select_related('quiz')
    return Response(ScoreSerializer(scores, many=True).data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def quiz_leaderboard(request, pk):
    """Top scores for a quiz (all users)."""
    scores = Score.objects.filter(quiz_id=pk).order_by('-percentage')[:20]
    return Response(ScoreSerializer(scores, many=True).data)
