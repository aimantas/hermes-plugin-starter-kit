"""Run from the root with python3 -m unittest discover -s tests."""
import importlib.util
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class PluginTest(unittest.TestCase):
    def setUp(self):
        path = ROOT / "__init__.py"
        self.assertTrue(path.is_file(), "Missing plugin entry point")
        spec = importlib.util.spec_from_file_location("example", path)
        assert spec and spec.loader
        plugin = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(plugin)
        self.tools = []
        plugin.register(self)
        self.assertEqual(len(self.tools), 1)
        tool = self.tools[0]
        self.assertEqual(tool["name"], "hermes_plugin_starter_kit_count")
        self.assertEqual(tool["schema"]["name"], tool["name"])
        self.handle = tool["handler"]

    def register_tool(self, **tool):
        self.tools.append(tool)

    def test_text(self):
        data = json.loads(self.handle({"text": "Two  words.\nOne 🐝"}, task_id="demo"))
        self.assertEqual(data, {"words": 4, "characters": 17})

    def test_empty(self):
        self.assertEqual(json.loads(self.handle({"text": ""}))["words"], 0)

    def test_invalid_input(self):
        for args in ({}, {"text": False}, {"text": "x" * 100001}):
            self.assertIn("error", json.loads(self.handle(args)))
