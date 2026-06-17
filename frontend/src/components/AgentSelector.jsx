export default function AgentSelector({ agents, selected, onSelect }) {
  const handleChange = (e) => {
    const agentId = parseInt(e.target.value)
    const agent = agents.find(a => a.id === agentId)
    onSelect(agent || null)
  }

  return (
    <div className="agent-selector">
      <label>选择智能体</label>
      <select value={selected?.id || ''} onChange={handleChange}>
        <option value="">请选择...</option>
        {agents.map(a => (
          <option key={a.id} value={a.id}>{a.name}</option>
        ))}
      </select>
    </div>
  )
}
