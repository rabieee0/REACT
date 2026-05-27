from rest_framework import serializers
from .models import Quiz, Question, Answer, Score


class AnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ['id', 'text', 'is_correct']


class AnswerPublicSerializer(serializers.ModelSerializer):
    """For students — hide correct flag until submission."""
    class Meta:
        model = Answer
        fields = ['id', 'text']


class QuestionSerializer(serializers.ModelSerializer):
    answers = AnswerSerializer(many=True)

    class Meta:
        model = Question
        fields = ['id', 'text', 'order', 'points', 'answers']

    def create(self, validated_data):
        answers_data = validated_data.pop('answers', [])
        question = Question.objects.create(**validated_data)
        for ans in answers_data:
            Answer.objects.create(question=question, **ans)
        return question


class QuestionPublicSerializer(serializers.ModelSerializer):
    """Student-facing: no correct answer exposed."""
    answers = AnswerPublicSerializer(many=True)

    class Meta:
        model = Question
        fields = ['id', 'text', 'order', 'points', 'answers']


class QuizSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    question_count = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'disaster_type', 'time_limit_minutes',
                  'passing_score', 'is_active', 'created_by', 'question_count',
                  'questions', 'created_at']
        read_only_fields = ['id', 'created_by', 'created_at']

    def get_question_count(self, obj):
        return obj.questions.count()


class QuizPublicSerializer(serializers.ModelSerializer):
    """Student-facing quiz: hides answer correctness."""
    questions = QuestionPublicSerializer(many=True, read_only=True)
    question_count = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'disaster_type', 'time_limit_minutes',
                  'passing_score', 'question_count', 'questions', 'created_at']

    def get_question_count(self, obj):
        return obj.questions.count()


class ScoreSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Score
        fields = ['id', 'quiz', 'quiz_title', 'user', 'username',
                  'raw_score', 'max_score', 'percentage', 'passed',
                  'answers_data', 'attempted_at']
        read_only_fields = ['id', 'user', 'raw_score', 'max_score',
                            'percentage', 'passed', 'attempted_at']


class QuizSubmitSerializer(serializers.Serializer):
    """Payload: {answers: [{question_id: X, answer_id: Y}, ...]}"""
    answers = serializers.ListField(
        child=serializers.DictField(child=serializers.IntegerField())
    )
