
import re
from datetime import datetime
from unittest.mock import patch

from backend.app.services.application_service import (
    generate_application_number
)


def test_application_number_has_correct_format():
    application_number = generate_application_number()

    assert re.fullmatch(
        r"APP-\d{8}-[A-F0-9]{16}",
        application_number
    )


def test_application_number_contains_current_date():
    application_number = generate_application_number()

    expected_date = datetime.now().strftime("%Y%m%d")

    assert application_number.startswith(
        f"APP-{expected_date}-"
    )


def test_application_numbers_are_unique():
    application_numbers = {
        generate_application_number()
        for _ in range(1000)
    }

    assert len(application_numbers) == 1000


def test_application_number_uses_uppercase_uuid():
    application_number = generate_application_number()

    unique_part = application_number.split("-")[2]

    assert unique_part == unique_part.upper()
    assert len(unique_part) == 16


def test_application_number_is_29_characters_long():
    application_number = generate_application_number()

    assert len(application_number) == 29


def test_application_number_uses_uuid_generator():
    with patch(
        "backend.app.services.application_service.uuid4"
    ) as mock_uuid:
        mock_uuid.return_value.hex = "abcdef1234567890abcdef1234567890"

        application_number = generate_application_number()

    assert application_number.endswith("ABCDEF1234567890")
