from pydantic import BaseModel, Field


class CodeRequest(BaseModel):

    source_code: str = Field(
        min_length=1,
        max_length=200000
    )