from rest_framework import serializers
from .models import DisasterModule, ModuleView
from users.serializers import UserSerializer


class DisasterModuleSerializer(serializers.ModelSerializer):
    created_by_name = serializers.SerializerMethodField()
    view_count = serializers.SerializerMethodField()
    user_completed = serializers.SerializerMethodField()

    class Meta:
        model = DisasterModule
        fields = ['id', 'title', 'description', 'content', 'video_url',
                  'disaster_type', 'created_by', 'created_by_name',
                  'is_active', 'order', 'view_count', 'user_completed',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']

    def get_created_by_name(self, obj):
        if obj.created_by:
            return f'{obj.created_by.first_name} {obj.created_by.last_name}'.strip() or obj.created_by.username
        return None

    def get_view_count(self, obj):
        return obj.views.count()

    def get_user_completed(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.views.filter(user=request.user, completed=True).exists()
        return False


class ModuleViewSerializer(serializers.ModelSerializer):
    module_title = serializers.CharField(source='module.title', read_only=True)

    class Meta:
        model = ModuleView
        fields = ['id', 'module', 'module_title', 'viewed_at', 'completed']
        read_only_fields = ['id', 'viewed_at']
