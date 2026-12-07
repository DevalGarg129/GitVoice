import ast
import json
import subprocess
import tempfile
import os


def analyze_complexity(source_code):

    result = {
        "cyclomatic_complexity": [],
        "maintainability_index": {},
        "loop_depth": 0
    }

    # 1. Calculate loop depth using AST
    class LoopAnalyzer(ast.NodeVisitor):

        def __init__(self):
            self.depth = 0
            self.max_depth = 0

        def visit_For(self, node):
            self.depth += 1
            self.max_depth = max(self.depth, self.max_depth)
            self.generic_visit(node)
            self.depth -= 1

        def visit_While(self, node):
            self.depth += 1
            self.max_depth = max(self.depth, self.max_depth)
            self.generic_visit(node)
            self.depth -= 1

    try:
        tree = ast.parse(source_code)
        analyzer = LoopAnalyzer()
        analyzer.visit(tree)

        result["loop_depth"] = analyzer.max_depth

    except SyntaxError:
        return {
            "error": "Invalid Python syntax"
        }

    with tempfile.TemporaryDirectory() as temp_dir:

        file_path = os.path.join(temp_dir, "sample.py")

        with open(file_path, "w", encoding="utf-8") as file:
            file.write(source_code)

        # 2. Cyclomatic complexity
        try:
            cc = subprocess.run(
                ["radon", "cc", "-j", file_path],
                capture_output=True,
                text=True,
                timeout=15
            )

            if cc.returncode == 0:
                data = json.loads(cc.stdout)

                result["cyclomatic_complexity"] = data.get(
                    os.path.basename(file_path), []
                )

        except (subprocess.TimeoutExpired, json.JSONDecodeError):
            result["cyclomatic_complexity_error"] = "Radon failed"

        # 3. Maintainability index
        try:
            mi = subprocess.run(
                ["radon", "mi", "-j", file_path],
                capture_output=True,
                text=True,
                timeout=15
            )

            if mi.returncode == 0:
                data = json.loads(mi.stdout)

                result["maintainability_index"] = data.get(
                    os.path.basename(file_path), {}
                )

        except (subprocess.TimeoutExpired, json.JSONDecodeError):
            result["maintainability_index_error"] = "Radon failed"

    return result