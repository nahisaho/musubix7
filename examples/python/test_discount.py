import unittest

from discount import discount


class DiscountTest(unittest.TestCase):
    def test_threshold(self):
        self.assertEqual(discount(100), 10)
        self.assertEqual(discount(99), 0)


if __name__ == "__main__":
    unittest.main()
