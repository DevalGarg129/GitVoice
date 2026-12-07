import ast
from collections import defaultdict


def detect_duplicates(source_code):

    findings = []

    try:
        tree = ast.parse(source_code)
    except SyntaxError:
        return findings

    functions = defaultdict(list)

    for node in ast.walk(tree):

        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):

            fingerprint = ast.dump(
                node,
                annotate_fields=True,
                include_attributes=False
            )

            functions[fingerprint].append({
                "name": node.name,
                "line": node.lineno
            })

    for fingerprint, matches in functions.items():

        if len(matches) > 1:

            findings.append({
                "type": "Duplicate Code",
                "message": "Identical function structures detected.",
                "functions": matches,
                "severity": "medium"
            })

    return findings