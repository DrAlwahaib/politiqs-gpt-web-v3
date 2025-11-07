"""
Behavior Analyzer Module
Analyzes political behaviors and classifies them
"""

from .analyzer import analyze_behavior
from .enhanced_analyzer import enhanced_analyze_behavior

__all__ = ['analyze_behavior', 'enhanced_analyze_behavior']
