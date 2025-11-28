import { http } from "@/utils/request";
import type { Score, ScoreDTO, PageQueryScoreDTO, PageResult } from "@/types";

// 分页查询成绩
export const getScorePage = (params: PageQueryScoreDTO) => {
  return http.get<PageResult<Score>>("/score/page", { params });
};

// 根据ID获取成绩
export const getScoreById = (id: number) => {
  return http.get<Score>(`/score/${id}`);
};

// 添加成绩
export const addScore = (data: ScoreDTO) => {
  return http.post<Score>("/score/add", data);
};

// 更新成绩
export const updateScore = (data: ScoreDTO) => {
  return http.put<string>("/score/update", data);
};

// 删除成绩
export const deleteScores = (ids: number[]) => {
  return http.delete<string>("/score/delete", { data: ids });
};
