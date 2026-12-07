from pydantic import BaseModel, Field

class PullRequestFileRequest(BaseModel):
    file_path: str = Field(min_length=1, max_length=500)
    patch: str = Field(min_length=1, max_length=50000)
    source_code: str = Field(min_length=1, max_length=200000)
