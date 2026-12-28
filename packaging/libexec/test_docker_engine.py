"""Offline checks. No system commands or real services."""
import unittest
from unittest.mock import patch
import docker_engine as engine


class TestEngine(unittest.TestCase):
    def test_bad_pool_is_rejected_before_commands(self):
        with patch.object(engine, "run") as call:
            for name in ("../../root", "-a", "Pool\n", "Pool;foo"):
                with self.assertRaises(engine.Blocked):
                    engine.pool_check(name, "1234")
            call.assert_not_called()

    def test_no_service_stop_after_changed_preview(self):
        with patch.object(engine, "preview", return_value=({"confirm":"new"}, {})), patch.object(engine, "stop") as stop:
            with self.assertRaises(engine.Blocked):
                engine.migrate("Test", "42", "old")
            stop.assert_not_called()

    def test_required_space(self):
        with patch.object(engine, "run", return_value=str(300 << 20)):
            self.assertEqual(engine.capacity("Test", {"docker": 44 << 20}), 300 << 20)
            with self.assertRaises(engine.Blocked):
                engine.capacity("Test", {"docker":44 << 20, "containerd":1})

    def test_wrong_dataset_cannot_pass_guard(self):
        with patch.object(engine,"run",side_effect=["42 ONLINE off","999"]):
            with self.assertRaises(engine.Blocked):
                engine.guard("docker","Test/nexos-engine-docker","42","111")

    def test_mount_precedes_service(self):
        for kind, ds in engine.datasets("Test").items():
            unit, drop = engine.units(kind,ds,"42","7").values()
            self.assertIn("Where=/var/lib/"+kind,unit)
            self.assertIn("What="+ds,unit)
            self.assertIn("Requires=var-lib-"+kind+".mount",drop)
            self.assertIn("guard "+kind+" "+ds+" 42 7",drop)

    def test_recover_after_copy_failure(self):
        with patch.object(engine,"preview",return_value=({"confirm":"ok"},{"ids":[]})), \
             patch.object(engine,"stop"), patch.object(engine,"pool_check"), \
             patch.object(engine,"run",return_value=str(1<<32)), patch.object(engine,"sizes",return_value={}), \
             patch.object(engine,"copy_tree",side_effect=OSError()), patch.object(engine,"rollback") as rollback:
            with self.assertRaisesRegex(engine.Blocked,"wieder aktiv"):
                engine.migrate("Test","42","ok")
            rollback.assert_called_once_with([],{"ids":[]})
