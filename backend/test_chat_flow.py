import uuid

from api.chat import get_chat_response


def test_guided_numerology_flow():
    session_id = f"test_{uuid.uuid4().hex}"

    response = get_chat_response("Name Correction", session_id)
    assert "Full Name" in response["answer"]
    assert response["step"] == 1
    assert response["total_steps"] == 6
    assert response["input_type"] == "text"

    response = get_chat_response("John Doe", session_id)
    assert "Date of Birth" in response["answer"]
    assert response["step"] == 2
    assert response["input_type"] == "date"

    response = get_chat_response("1990-05-15", session_id)
    assert "Gender" in response["answer"]
    assert response["step"] == 3
    assert response["input_type"] == "button_only"

    response = get_chat_response("Male", session_id)
    assert "guidance" in response["answer"].lower()
    assert response["step"] == 4
    assert response["buttons"]

    category = response["buttons"][0]
    response = get_chat_response(category, session_id)
    assert "like to know" in response["answer"]
    assert response["step"] == 5
    assert response["buttons"]

    question = response["buttons"][0]
    response = get_chat_response(question, session_id)
    assert "prediction" in response["answer"].lower()
    assert response["step"] == 6
    assert response["buttons"]

    response = get_chat_response("Today", session_id)
    assert response["type"] == "service_cards"
    assert response["profileComplete"] is True
    assert response["services"]
    assert "Today's Prediction" in response["answer"]
